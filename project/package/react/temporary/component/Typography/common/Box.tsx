import { Box, BoxProps } from "@mui/material";
import { ForwardedRef, forwardRef } from "react";
import { TypographyPresetType, TypographyUtils } from "../Utils";

/**
 * 排版盒子
 */
export const TypographyBox = forwardRef(
    (props: IProps, ref: ForwardedRef<HTMLDivElement>) => {
        const { preset, children, ...Rest } = props;

        return (
            <Box
                ref={ref}
                {
                ...TypographyUtils.normalConfig(preset)
                }
                {...Rest} >
                {children}
            </Box >
        );
    },
);

interface IProps extends BoxProps {
    /**
     * 预设样式
     */
    preset: TypographyPresetType;
}

type TConfig = {
    [K in TypographyPresetType]: {
        size?: BoxProps["fontSize"];
        weight?: BoxProps["fontWeight"];
        lineHeight?: BoxProps["lineHeight"];
        letterSpacing?: BoxProps["letterSpacing"];
        textTransform?: BoxProps["textTransform"];
    };
};

export { TConfig as TypographyBoxConfig };

