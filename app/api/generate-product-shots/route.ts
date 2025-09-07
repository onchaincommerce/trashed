import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;
    const refineInstructions = formData.get('refineInstructions') as string;
    const garmentText = formData.get('garmentText') as string;

    if (!imageFile) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Convert image to base64
    const imageBuffer = await imageFile.arrayBuffer();
    const imageBase64 = Buffer.from(imageBuffer).toString('base64');
    const mimeType = imageFile.type;

    // Define 3 different product angles - always use white background
    const angles = [
      'front view, centered product shot, straight on angle, professional studio lighting',
      'three-quarter view, slightly angled to show depth and dimension, professional product photography',
      'side profile view, showing the garment silhouette and details, clean studio setup'
    ];

    const basePrompt = `Transform this garment photo into a perfect product shot.

REQUIREMENTS:
1. Remove the background completely
2. Replace with a solid white (#FFFFFF) background
3. Smooth out all wrinkles and imperfections
4. Perfect the lighting and shadows
5. Center the garment with ideal positioning
6. Make the fabric look pristine and high-quality
7. Ensure professional fashion photography quality
8. 1080x1080 square format
9. Clean, minimal aesthetic
10. Professional e-commerce product photography style
11. IMPORTANT: Remove any hangers, clips, or hanging devices completely - show only the garment itself
12. Display the garment as if it's naturally positioned without any support structures

${garmentText ? `IMPORTANT: Ensure any text, logos, or branding on the garment reads exactly: "${garmentText}". Pay special attention to accurate text reproduction.` : ''}

${refineInstructions ? `ADDITIONAL REFINEMENT INSTRUCTIONS: ${refineInstructions}` : ''}`;

    // Generate 3 different product shots in parallel
    const promises = angles.map(async (angle) => {
      const prompt = `${basePrompt}

ANGLE REQUIREMENTS:
${angle}

Create a flawless product photograph suitable for professional e-commerce with the specified angle and white background. Ensure no hangers or support devices are visible.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${process.env.GOOGLE_AI_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt
                  },
                  {
                    inlineData: {
                      data: imageBase64,
                      mimeType: mimeType,
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`API call failed: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.error) {
        throw new Error(`Gemini API error: ${result.error.message}`);
      }

      // Extract the generated image
      if (result.candidates?.[0]?.content?.parts) {
        for (const part of result.candidates[0].content.parts) {
          if (part.inlineData) {
            return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          }
        }
      }
      
      throw new Error('No image generated');
    });

    try {
      const imageUrls = await Promise.all(promises);
      console.log('Product shots generation response received');
      
      return NextResponse.json({
        success: true,
        message: 'Professional product shots generated',
        imageUrls: imageUrls,
        type: 'product-shots',
      });
    } catch (error) {
      console.error('Error generating some product shots:', error);
      
      // Try to generate at least one shot if parallel generation fails
      const fallbackResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${process.env.GOOGLE_AI_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `${basePrompt}

ANGLE REQUIREMENTS:
${angles[0]}

Create a flawless product photograph suitable for professional e-commerce with white background. Ensure no hangers or support devices are visible.`
                  },
                  {
                    inlineData: {
                      data: imageBase64,
                      mimeType: mimeType,
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      if (fallbackResponse.ok) {
        const fallbackResult = await fallbackResponse.json();
        if (fallbackResult.candidates?.[0]?.content?.parts) {
          for (const part of fallbackResult.candidates[0].content.parts) {
            if (part.inlineData) {
              return NextResponse.json({
                success: true,
                message: 'Single product shot generated (fallback)',
                imageUrls: [`data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`],
                type: 'product-shots',
              });
            }
          }
        }
      }

      return NextResponse.json({
        success: false,
        error: 'Failed to generate product shots',
      });
    }

  } catch (error) {
    console.error('Error generating product shots:', error);
    return NextResponse.json(
      { error: 'Failed to generate product shots' },
      { status: 500 }
    );
  }
}
