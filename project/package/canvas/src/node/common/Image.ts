import { Vector4Array } from "@r/core/object/math/vector/Vector4";
import OffscreenCanvasObject from "@r/web/object/OffscreenCanvas";
import { ResourceUtils, SourceConfig } from "@r/web/util/Resource";
import DrawCTXNode, { DrawCTXNodeConfig, DrawCTXNodeEvent, DrawCTXNodeRule } from "../Draw";

/**
 * 图像节点
 */
export default class Image extends DrawCTXNode<IConfig, IStyle, DrawCTXNodeEvent> {

    constructor(config?: IConfig) {
        super();

        config && this.setConfig(config);
    }

    /**
     * 资源
     */
    public source?: CanvasImageSource;
    /**
     * 离屏
     */
    public readonly offscreen = new OffscreenCanvasObject("2d");

    /**
     * 绘制离屏
     */
    public drawOffscreen(style?: IStyle): void {
        const
            {
                size,
                source,
                offscreen
            } = this;

        if (
            !source
            || offscreen.complate
            || !size.valid()
            || !offscreen.valid()
            || (source instanceof HTMLImageElement && !source.complete)
            || source instanceof HTMLVideoElement
        ) return;

        const
            {
                size: {
                    width,
                    height
                }
            } = this,
            ctx = offscreen.obtainCtx()!,
            options = [0, 0, width, height] as const;

        offscreen.applySize(size);

        this.applyStyle(ctx, style);

        ctx.clearRect(...options);
        ctx.drawImage(source, ...options);

        offscreen.complate = true;
    }

    public setConfig(config: IConfig): void {
        super.setConfig(config, true);

        const {
            source
        } = config;

        if (source) {
            this.source = ResourceUtils.generateElement(source, ({ width, height }) => {
                if (!source.mode) return;

                this.size.set(width, height, true);
                this.updatePath2D();
            });
        }

        !source?.mode && this.updatePath2D();
    }

    public applyStyle(ctx: Canvas.Context2D, style?: IStyle | undefined): void {
        const {
            filter = ctx.filter
        } = style ?? this.style;

        ctx.filter = filter;
    }

    public draw(ctx: Canvas.Context2D, style?: IStyle): void {
        if (!this.source || !this.size.valid()) return;

        const
            {
                size: {
                    width,
                    height
                },
                anchor,
                source,
                offscreen
            } = this,
            transform: Vector4Array = [
                anchor?.x ?? 0,
                anchor?.y ?? 0,
                width,
                height
            ],
            {
                offset
            } = style ?? this.style;

        let target: CanvasImageSource = source;

        if (!(source instanceof HTMLVideoElement)) {
            const {
                canvas,
                complate
            } = offscreen;

            target = canvas;

            !complate && this.drawOffscreen(style);
        }
        else this.applyStyle(ctx, style);

        if (offset) {
            const {
                x,
                y,
                width,
                height
            } = offset;

            ctx.drawImage(target, x, y, width, height, ...transform);
        }
        else ctx.drawImage(target, ...transform);
    }

    public copy(target: this, silence?: boolean): this {
        const {
            source,
            offscreen
        } = target;

        Object.assign(this, {
            source,
            offscreen
        });

        return super.copy(target, silence);
    }

    public destroy(depth?: boolean): void {
        super.destroy();

        if (depth) {
            const {
                source,
            } = this;

            if (source instanceof HTMLElement) {

                if (source instanceof HTMLVideoElement) {
                    source.pause();
                }

                source.remove();
            }
            else if (source instanceof ImageBitmap) {
                source.close();
            }
            else if (source instanceof VideoFrame) {
                source.close();
            }
        }

        this.offscreen.destroy();

        Object.assign(this, {
            source: void 0,
            offscreen: void 0
        });
    }
}

interface IConfig extends Variant.Omit<DrawCTXNodeConfig, "style">, Partial<Pick<Image, "style">> {
    /**
     * 资源
     */
    source?: SourceConfig;
}

interface IStyle extends Partial<Pick<CanvasFilters, "filter">> {
    /**
     * 偏移
     */
    offset?: VectorObject.Vector2 & VectorObject.Vector2Size;
}

interface IRule extends Variant.Omit<DrawCTXNodeRule, "style">, Partial<Pick<IConfig, "style">> { }

export { IConfig as ImageConfig, IRule as ImageRule, IStyle as ImageStyle };

declare global {
    namespace Canvas {
        interface TemplateMap {
            /**
             * 图像
             */
            image: IConfig;
        }
    }
}