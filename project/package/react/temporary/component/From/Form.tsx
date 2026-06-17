import FormData, { FormDataConfig, FormDataMaping } from "@/package/react/temporary/component/From/FormData";
import {
    Box,
    Checkbox,
    Divider,
    FormControl,
    FormHelperText,
    FormLabel,
    Grid,
    GridProps,
    InputLabel,
    MenuItem,
    Radio,
    RadioGroup,
    Select,
    Stack,
    Switch,
    TextareaAutosize,
    TextField,
} from "@mui/material";
import { PolyUtils } from "@r/core/util/Poly";
import ViewComponent, { ViewComponentProps, ViewComponentState } from "@r/react/component/View";
import { cloneElement, Fragment, ReactElement, ReactNode } from "react";


/**
 * 表单
 */
export default class Form extends ViewComponent<IProps, IState> {
    renderDivider(data: FormData): ReactNode {
        if (data.value.type !== FormDataMaping.DIVIDER) return <></>;
        const {
            value: { props },
        } = data;
        return <Divider {...props} />;
    }

    renderInput(data: FormData): ReactNode {
        if (data.value.type !== FormDataMaping.INPUT) return <></>;
        const {
            value: { iv, label, error, props },
        } = data;
        return (
            <Fragment>
                {label && <FormLabel>{label}</FormLabel>}
                <TextField label={label} value={iv} {...props} />
                {error && (
                    <FormHelperText>{PolyUtils.func(error)}</FormHelperText>
                )}
            </Fragment>
        );
    }

    renderCheckbox(data: FormData): ReactNode {
        if (data.value.type !== FormDataMaping.CHECKBOX) return <></>;
        const {
            value: { iv, label, error, props, list },
        } = data;
        return (
            <Fragment>
                {label && <FormLabel>{label}</FormLabel>}
                <Box>
                    {list?.map((item, index) => (
                        <Checkbox
                            key={index}
                            value={item}
                            checked={iv?.includes(item as never)}
                            {...props}
                        />
                    ))}
                </Box>
                {error && (
                    <FormHelperText>{PolyUtils.func(error)}</FormHelperText>
                )}
            </Fragment>
        );
    }

    renderRadio(data: FormData): ReactNode {
        if (data.value.type !== FormDataMaping.RADIO) return <></>;
        const {
            value: { iv, label, error, props, list },
        } = data;
        return (
            <Fragment>
                {label && <FormLabel>{label}</FormLabel>}
                <RadioGroup>
                    {list?.map((item, index) => (
                        <Radio
                            key={index}
                            value={item}
                            checked={iv === item}
                            {...props}
                        />
                    ))}
                </RadioGroup>
                {error && (
                    <FormHelperText>{PolyUtils.func(error)}</FormHelperText>
                )}
            </Fragment>
        );
    }

    renderSwitch(data: FormData): ReactNode {
        if (data.value.type !== FormDataMaping.SWITCH) return <></>;
        const {
            value: { iv, label, error, props },
        } = data;
        return (
            <Fragment>
                {label && <FormLabel>{label}</FormLabel>}
                <Switch value={iv} {...props} />
                {error && (
                    <FormHelperText>{PolyUtils.func(error)}</FormHelperText>
                )}
            </Fragment>
        );
    }

    renderSelect(data: FormData): ReactNode {
        if (data.value.type !== FormDataMaping.SELECT) return <></>;
        const {
            value: { iv, label, error, props, list },
        } = data;
        return (
            <Fragment>
                {label && <InputLabel>{label}</InputLabel>}
                <Select label={label} value={iv} {...props}>
                    {list?.map((item, index) => (
                        <MenuItem key={index} children={item.value} {...item} />
                    )) ?? (
                            <MenuItem disabled>
                                <em>暂无数据</em>
                            </MenuItem>
                        )}
                </Select>
                {error && (
                    <FormHelperText>{PolyUtils.func(error)}</FormHelperText>
                )}
            </Fragment>
        );
    }

    renderTextarea(data: FormData): ReactNode {
        if (data.value.type !== FormDataMaping.TEXTAREA) return <></>;
        const {
            value: { iv, label, error, props },
        } = data;
        return (
            <Fragment>
                {label && <FormLabel>{label}</FormLabel>}
                <TextareaAutosize
                    value={iv}
                    className="border border-black/30 min-h-12 p-1 resize"
                    {...props}
                />
                {error && (
                    <FormHelperText>{PolyUtils.func(error)}</FormHelperText>
                )}
            </Fragment>
        );
    }

    renderElement(data: FormData): ReactNode {
        const {
            value: { type },
        } = data;
        switch (type) {
            case FormDataMaping.DIVIDER:
                return this.renderDivider(data);
            case FormDataMaping.INPUT:
                return this.renderInput(data);
            case FormDataMaping.CHECKBOX:
                return this.renderCheckbox(data);
            case FormDataMaping.RADIO:
                return this.renderRadio(data);
            case FormDataMaping.SWITCH:
                return this.renderSwitch(data);
            case FormDataMaping.SELECT:
                return this.renderSelect(data);
            case FormDataMaping.TEXTAREA:
                return this.renderTextarea(data);
            default:
                return <></>;
        }
    }

    renderResultElement(data: FormData): ReactNode {
        const {
            value: { type, element, props, list },
        } = data;
        return type === FormDataMaping.GRID ? (
            list && this.renderGroupElement(list, props)
        ) : (
            <FormControl fullWidth sx={{ minHeight: "100%" }}>
                {element ?? this.renderElement(data)}
            </FormControl>
        );
    }

    renderGroupElement(data: TModule, props?: GridProps): ReactNode {
        const array: TPropsData[] = Array.isArray(data) ? data : [data];
        return (
            <Grid container flexWrap="nowrap" {...props}>
                {array.map((item, index) => {
                    const itemData: FormData = this.formatData(item);
                    if (itemData.value.type === FormDataMaping.DIVIDER)
                        return this.renderDivider(itemData);
                    return (
                        <Grid key={index} size="grow">
                            {this.renderResultElement(itemData)}
                        </Grid>
                    );
                })}
            </Grid>
        );
    }

    renderDatas(data: TModule[]): ReactNode {
        return data.map((item, index) =>
            cloneElement(
                (Array.isArray(item)
                    ? this.renderGroupElement(item)
                    : this.renderResultElement(
                        this.formatData(item),
                    )) as ReactElement,
                {
                    key: index,
                },
            ),
        );
    }

    render(): ReactNode {
        return (
            <form className="w-full">
                <Stack gap={2}>
                    {this.renderDatas(this.mergerProps.modules)}
                </Stack>
            </form>
        );
    }

    /**
     * 格式化数据
     * @param data
     * @returns
     */
    protected formatData(data: TPropsData): FormData {
        return data instanceof FormData ? data : new FormData(data);
    }
}

interface IState extends ViewComponentState { }

interface IProps extends ViewComponentProps {
    /**
     * 模块
     */
    modules: TModule[];
}

type TPropsData = FormData | FormDataConfig;

type TModule = TPropsData | TPropsData[];

export { TModule as FormModule, IProps as FormProps, IState as FormState };

