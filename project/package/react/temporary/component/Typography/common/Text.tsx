import { Typography, TypographyProps } from "@mui/material";
import { ForwardedRef, forwardRef } from "react";
import { TypographyPresetType, TypographyUtils } from "../Utils";

/**
 * 排版文本
 */
export const TypographyText = forwardRef(
    (props: IProps, ref: ForwardedRef<HTMLPreElement>) => {
        const { preset, children, ...Rest } = props;

        return (
            <Typography
                ref={ref}
                color="#fff"
                whiteSpace="pre-line"
                {...TypographyUtils.normalTypographyConfig(preset)}
                {...Rest}
            >
                {children}
            </Typography>
        );
    },
);

interface IProps extends TypographyProps {
    /**
     * 预设样式
     */
    preset: TypographyPresetType;
}

type TConfig = {
    [K in TypographyPresetType]: {
        size?: TypographyProps["fontSize"];
        weight?: TypographyProps["fontWeight"];
        lineHeight?: TypographyProps["lineHeight"];
        letterSpacing?: TypographyProps["letterSpacing"];
        textTransform?: TypographyProps["textTransform"];
    };
};

export { TConfig as TypographyTextConfig, IProps as TypographyTextProps };

