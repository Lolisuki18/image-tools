import { ImageResponse } from 'next/og';
import { readFileSync } from 'fs';
import { join } from 'path';

// Route segment config
export const runtime = 'nodejs';
export const size = { width: 192, height: 192 };
export const contentType = 'image/png';

export default function Icon() {
  const imagePath = join(process.cwd(), 'public', 'logo.jpg');
  const imageBuf = readFileSync(imagePath);
  const base64Image = imageBuf.toString('base64');
  const src = `data:image/jpeg;base64,${base64Image}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '24%',
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          <img
            src={src}
            style={{
              width: '110%',
              height: '110%',
              objectFit: 'cover',
              marginLeft: '-5%',
              marginTop: '-5%',
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
