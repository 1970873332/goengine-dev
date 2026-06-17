import { BoxProps, TypographyProps } from "@mui/material";
import { Preset } from "./data/Preset";

/**
 * 排版工具类
 */
export abstract class TypographyUtils {
    
    public static normalConfig(type: TPreset): Partial<BoxProps> {
        const { size, weight, lineHeight, letterSpacing, textTransform } =
            Preset[type];

        return {
            fontSize: size,
            fontWeight: weight,
            lineHeight: lineHeight,
            letterSpacing: letterSpacing,
            textTransform: textTransform,
        };
    }

    public static normalTypographyConfig(
        type: TPreset,
    ): Partial<TypographyProps> {
        const { size, weight, lineHeight, letterSpacing, textTransform } =
            Preset[type];

        return {
            fontSize: size,
            fontWeight: weight,
            lineHeight: lineHeight,
            letterSpacing: letterSpacing,
            textTransform: textTransform,
        };
    }
}

/**
 * 预设类型
 */
type TPreset =
    | "title"
    | "middleTitle"
    | "smallTitle"
    | "viceTitle"
    | "middleViceTitle"
    | "smallViceTitle"
    | "bigContent"
    | "content"
    | "middleContent"
    | "smallContent";

export { TPreset as TypographyPresetType };

