/**
 * 字符工具类
 */
export abstract class StringUtils {
    /**
     * 归一化样式名称
     * @param name
     * @returns
     */
    public static normalStyledName(name: string): string {
        return `&.${name.replace(/(base--)|(Mui-)/g, "")}`;
    }
}