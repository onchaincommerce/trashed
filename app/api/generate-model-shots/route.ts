import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;
    const backgroundColor = formData.get('backgroundColor') as string || '#ffffff';
    const modelSize = formData.get('modelSize') as string || 'medium';
    const modelEthnicity = formData.get('modelEthnicity') as string || 'white';
    const refineInstructions = formData.get('refineInstructions') as string;
    const garmentText = formData.get('garmentText') as string;

    if (!imageFile) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Convert image to base64
    const imageBuffer = await imageFile.arrayBuffer();
    const imageBase64 = Buffer.from(imageBuffer).toString('base64');
    const mimeType = imageFile.type;

    // Define 3 different poses/angles
    const poses = [
      'front view pose, looking directly at camera, hands at sides, confident stance',
      'three-quarter view pose, slightly turned to the side, one hand on hip, elegant pose',
      'side profile pose, showing the garment silhouette, artistic fashion pose'
    ];

    const basePrompt = `Create a professional fashion model shot showing this garment being worn.

SPECIFIC MODEL REQUIREMENTS:
- Ethnicity: ${modelEthnicity === 'white' ? 'Caucasian' : 
             modelEthnicity === 'black' ? 'African American' :
             modelEthnicity === 'hispanic' ? 'Hispanic/Latina' :
             modelEthnicity === 'asian' ? 'Asian' :
             modelEthnicity === 'middle-eastern' ? 'Middle Eastern' : 
             'Mixed ethnicity or other diverse background'}
- Body type: ${modelSize === 'petite' ? 'Petite build (size 0-4)' :
              modelSize === 'small' ? 'Small build (size 4-8)' :
              modelSize === 'medium' ? 'Medium build (size 8-12)' :
              modelSize === 'large' ? 'Large build (size 12-16)' :
              'Plus size build (size 16-22)'}
- Age: 22-35 years old
- Professional fashion model appearance

GARMENT REQUIREMENTS:
1. Perfect fit and styling on the specified model type
2. Remove all wrinkles and imperfections from garment
3. Vibrant, true-to-life colors
4. Professional fashion photography quality
5. Background: solid ${backgroundColor} color
6. 1080x1080 square format
7. High-end fashion magazine aesthetic
8. Proper lighting and shadows

${garmentText ? `IMPORTANT: Ensure any text, logos, or branding on the garment reads exactly: "${garmentText}". Pay special attention to accurate text reproduction.` : ''}

${refineInstructions ? `ADDITIONAL REFINEMENT INSTRUCTIONS: ${refineInstructions}` : ''}`;

    // Generate 3 different shots in parallel
    const promises = poses.map(async (pose) => {
      const prompt = `${basePrompt}

POSE REQUIREMENTS:
${pose}

Create a stunning fashion photograph that shows this garment looking perfect on the specified model type with the chosen background color and specific pose.`;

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
      console.log('Model shots generation response received');
      
      return NextResponse.json({
        success: true,
        message: 'Professional model shots generated',
        imageUrls: imageUrls,
        type: 'model-shots',
      });
    } catch (error) {
      console.error('Error generating some model shots:', error);
      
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

POSE REQUIREMENTS:
${poses[0]}

Create a stunning fashion photograph that shows this garment looking perfect on the specified model type with the chosen background color.`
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
                message: 'Single model shot generated (fallback)',
                imageUrls: [`data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`],
                type: 'model-shots',
              });
            }
          }
        }
      }

      return NextResponse.json({
        success: false,
        error: 'Failed to generate model shots',
      });
    }

  } catch (error) {
    console.error('Error generating model shots:', error);
    return NextResponse.json(
      { error: 'Failed to generate model shots' },
      { status: 500 }
    );
  }
}
