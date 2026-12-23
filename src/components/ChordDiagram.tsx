import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { ChordVoicing } from '../types/music';
import { useTheme } from '../theme/ThemeContext';

interface ChordDiagramProps {
  voicing: ChordVoicing;
  width?: number;
  height?: number;
}

const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'];
const FRET_COUNT = 5;

/**
 * Crisp vector guitar chord diagram supporting open/muted strings,
 * finger numbers, nut or starting fret label, and barre chords.
 */
export function ChordDiagram({ voicing, width = 220, height = 250 }: ChordDiagramProps) {
  const { theme } = useTheme();

  const padLeft = 36;
  const padRight = 24;
  const padTop = 36;
  const padBottom = 28;

  const gridWidth = width - padLeft - padRight;
  const gridHeight = height - padTop - padBottom;
  const stringGap = gridWidth / 5;
  const fretGap = gridHeight / FRET_COUNT;

  const getStringX = (stringIndex: number) => padLeft + stringIndex * stringGap;
  const getFretY = (relativeFret: number) => padTop + relativeFret * fretGap;

  const dotRadius = Math.min(stringGap, fretGap) * 0.34;
  const gridColor = theme.isDark ? 'rgba(255,255,255,0.24)' : 'rgba(15,23,42,0.22)';
  const nutColor = theme.text;
  const dotColor = theme.accent;
  const dotTextColor = theme.isDark ? '#06101F' : '#FFFFFF';

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        {/* Nut or base fret indicator */}
        {voicing.baseFret === 1 ? (
          <Rect
            x={padLeft - 1}
            y={padTop - 4}
            width={gridWidth + 2}
            height={5}
            rx={2}
            fill={nutColor}
          />
        ) : (
          <SvgText
            x={padLeft - 14}
            y={padTop + fretGap * 0.62}
            fill={theme.textSecondary}
            fontSize={13}
            fontWeight="700"
            textAnchor="end"
          >
            {`${voicing.baseFret}fr`}
          </SvgText>
        )}

        {/* Horizontal fret lines */}
        {Array.from({ length: FRET_COUNT + 1 }).map((_, fretIdx) => (
          <Line
            key={`fret-${fretIdx}`}
            x1={padLeft}
            y1={getFretY(fretIdx)}
            x2={padLeft + gridWidth}
            y2={getFretY(fretIdx)}
            stroke={gridColor}
            strokeWidth={fretIdx === 0 ? 2 : 1.2}
          />
        ))}

        {/* Vertical string lines (thicker on low E) */}
        {Array.from({ length: 6 }).map((_, strIdx) => (
          <Line
            key={`str-${strIdx}`}
            x1={getStringX(strIdx)}
            y1={padTop}
            x2={getStringX(strIdx)}
            y2={padTop + gridHeight}
            stroke={gridColor}
            strokeWidth={2.2 - strIdx * 0.22}
          />
        ))}

        {/* Barre indicators */}
        {voicing.barres?.map((barre, idx) => {
          const relFret = barre.fret - voicing.baseFret + 1;
          if (relFret < 1 || relFret > FRET_COUNT) return null;
          // fromString/toString are 1-indexed from high e (1) to low E (6)
          const leftStrIdx = 6 - barre.toString;
          const rightStrIdx = 6 - barre.fromString;
          const x1 = getStringX(Math.min(leftStrIdx, rightStrIdx));
          const x2 = getStringX(Math.max(leftStrIdx, rightStrIdx));
          const cy = getFretY(relFret - 0.5);

          return (
            <Rect
              key={`barre-${idx}`}
              x={x1 - dotRadius}
              y={cy - dotRadius * 0.82}
              width={x2 - x1 + dotRadius * 2}
              height={dotRadius * 1.64}
              rx={dotRadius * 0.82}
              fill={dotColor}
              opacity={0.92}
            />
          );
        })}

        {/* Open / Muted markers & Finger dots */}
        {voicing.frets.map((fret, strIdx) => {
          const cx = getStringX(strIdx);
          const markerY = padTop - 16;

          if (fret < 0) {
            return (
              <SvgText
                key={`mute-${strIdx}`}
                x={cx}
                y={markerY + 4}
                fill={theme.textMuted}
                fontSize={14}
                fontWeight="700"
                textAnchor="middle"
              >
                ×
              </SvgText>
            );
          }

          if (fret === 0) {
            return (
              <Circle
                key={`open-${strIdx}`}
                cx={cx}
                cy={markerY}
                r={5.5}
                stroke={theme.textSecondary}
                strokeWidth={1.8}
                fill="none"
              />
            );
          }

          const relFret = fret - voicing.baseFret + 1;
          if (relFret < 1 || relFret > FRET_COUNT) return null;
          const cy = getFretY(relFret - 0.5);
          const finger = voicing.fingers?.[strIdx];

          return (
            <React.Fragment key={`dot-${strIdx}`}>
              <Circle cx={cx} cy={cy} r={dotRadius} fill={dotColor} />
              {finger ? (
                <SvgText
                  x={cx}
                  y={cy + 4}
                  fill={dotTextColor}
                  fontSize={11}
                  fontWeight="800"
                  textAnchor="middle"
                >
                  {String(finger)}
                </SvgText>
              ) : null}
            </React.Fragment>
          );
        })}

        {/* Bottom string tuning labels */}
        {STRING_LABELS.map((label, strIdx) => (
          <SvgText
            key={`label-${strIdx}`}
            x={getStringX(strIdx)}
            y={padTop + gridHeight + 20}
            fill={theme.textMuted}
            fontSize={11}
            fontWeight="600"
            textAnchor="middle"
          >
            {label}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
