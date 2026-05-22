import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

const FractionCard: React.FC<{top: string; bottom: string; accent: string}> = ({top, bottom, accent}) => (
  <div
    style={{
      width: 128,
      height: 156,
      borderRadius: 22,
      background: 'rgba(255, 250, 229, 0.96)',
      border: `6px solid ${accent}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 14px 24px rgba(12, 48, 33, 0.28)',
      color: '#173d31',
      fontWeight: 900,
    }}
  >
    <div style={{fontSize: 58, lineHeight: 0.88}}>{top}</div>
    <div style={{width: 74, height: 6, borderRadius: 999, background: '#173d31', margin: '12px 0 10px'}} />
    <div style={{fontSize: 58, lineHeight: 0.88}}>{bottom}</div>
  </div>
);

export const FractionOverOneThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #fff3d8 0%, #f6dfb8 68%, #e8c38d 100%)',
        fontFamily:
          '"Yu Gothic", "YuGothic", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 18% 16%, rgba(255,255,255,0.8) 0 8%, transparent 24%), radial-gradient(circle at 88% 18%, rgba(255,255,255,0.55) 0 7%, transparent 22%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 168,
          right: 168,
          top: 88,
          height: 728,
          borderRadius: 34,
          background: '#2d604c',
          border: '22px solid #9a6b3d',
          boxShadow: '0 28px 54px rgba(75, 43, 18, 0.25)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.09), transparent 30%, rgba(0,0,0,0.1) 100%), repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 7px)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: 76,
            top: 52,
            padding: '18px 30px',
            borderRadius: 999,
            background: '#fff1bd',
            color: '#264b3d',
            fontSize: 34,
            fontWeight: 900,
            boxShadow: '0 10px 20px rgba(0,0,0,0.16)',
          }}
        >
          小学生算数
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 132,
            textAlign: 'center',
            color: '#fff7d6',
            fontSize: 104,
            fontWeight: 900,
            lineHeight: 1.05,
            textShadow: '0 7px 0 rgba(19, 55, 42, 0.52), 0 18px 28px rgba(0,0,0,0.26)',
          }}
        >
          仮分数って
          <br />
          なに？
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 502,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 26,
          }}
        >
          <FractionCard top="3" bottom="3" accent="#f3c14f" />
          <div style={{fontSize: 72, color: '#fff7d6', fontWeight: 900, textShadow: '0 6px 12px rgba(0,0,0,0.25)'}}>
            = 1
          </div>
          <div
            style={{
              width: 92,
              height: 12,
              borderRadius: 999,
              background: '#fff7d6',
              position: 'relative',
              transform: 'rotate(0deg)',
              boxShadow: '0 6px 12px rgba(0,0,0,0.2)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: -8,
                top: -20,
                width: 0,
                height: 0,
                borderTop: '26px solid transparent',
                borderBottom: '26px solid transparent',
                borderLeft: '36px solid #fff7d6',
              }}
            />
          </div>
          <FractionCard top="4" bottom="3" accent="#ff8f72" />
          <div
            style={{
              fontSize: 56,
              color: '#fff7d6',
              fontWeight: 900,
              textShadow: '0 6px 12px rgba(0,0,0,0.25)',
            }}
          >
            1より大きい？
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 396,
            textAlign: 'center',
            color: '#fff1bd',
            fontSize: 42,
            fontWeight: 900,
            textShadow: '0 5px 12px rgba(0,0,0,0.22)',
          }}
        >
          4/3 は 1より大きい？
        </div>
      </div>

      <Img
        src={staticFile('characters/enpitchi_v2/pointing/mouth-open.png')}
        style={{
          position: 'absolute',
          left: 68,
          bottom: 32,
          width: 470,
          filter: 'drop-shadow(0 26px 24px rgba(80, 43, 18, 0.32))',
        }}
      />
      <Img
        src={staticFile('characters/keshippi_v2/laughing/mouth-open.png')}
        style={{
          position: 'absolute',
          right: 58,
          bottom: 24,
          width: 430,
          filter: 'drop-shadow(0 26px 24px rgba(80, 43, 18, 0.32))',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 540,
          right: 540,
          bottom: 36,
          height: 22,
          borderRadius: 999,
          background: 'linear-gradient(90deg, #f2c45c, #ff8f72, #7cc6ff)',
          opacity: 0.92,
        }}
      />
    </AbsoluteFill>
  );
};
