import BaseCTXNode, { BaseCTXNodeAny, BaseCTXNodeRule } from "@r/canvas/node/Base";
import Clan from "@r/canvas/node/mutation/Clan";
import Entrust from "@r/canvas/node/mutation/Entrust";
import Scene from "@r/canvas/node/wrap/Scene";
import DrawCTXNode, { DrawCTXNodeAny, DrawCTXNodeRule } from "../node/Draw";
import Batch, { BatchAny } from "../node/mutation/Batch";
import { TransformUtils } from "../util/Transform";

/**
 * Canvas渲染
 */
export default class CanvasRenderer {

    constructor(config: IConfig) {
        const {
            ctx = this.ctx
        } = config;

        Object.assign(this, {
            ctx
        });
    }

    /**
     * 画布上下文
     */
    protected ctx?: Canvas.Context2D | null;

    /**
     * 渲染节点
     * @param node 
     */
    public static renderNode(
        ctx: Canvas.Context2D,
        node: BaseCTXNodeAny,
        options?: {
            /**
             * 绘制
             * @param ctx 
             * @param node 
             * @returns 
             */
            draw?: (ctx: Canvas.Context2D, node: DrawCTXNodeAny) => void;
        }
    ): void {
        if (!node.visible) return;

        const
            {
                clip,
                path,
                children,
                worldMatrix,
            } = node;

        // 保存
        ctx.save();
        // 应用世界矩阵
        TransformUtils.transformMatrix(ctx, worldMatrix);
        // 裁剪
        clip && ctx.clip(path, typeof clip === "string" ? clip : void 0);
        // 绘制节点
        if (node instanceof DrawCTXNode) {
            const
                {
                    drawing
                } = node,
                {
                    draw
                } = options ?? {};

            // 绘制
            drawing && (draw ? draw(ctx, node) : node.draw(ctx));
        }
        // 绘制代理节点
        else if (node instanceof Entrust) {
            const {
                target: {
                    value: targetValue
                }
            } = node;

            targetValue && this.renderNode(ctx, targetValue);
        }
        // 绘制族节点
        else if (node instanceof Clan) {
            const {
                group
            } = node;

            this.renderNode(ctx, group);
        }
        // 绘制批处理节点
        else if (node instanceof Batch) {
            const {
                offscreen: {
                    canvas,
                    complate,
                }
            } = node;

            // 预渲染批处理节点
            !complate && CanvasRenderer.preRenderBatch(node);
            // 绘制纹理
            ctx.drawImage(canvas, 0, 0);
        }

        // 绘制子项
        children.forEach(item => this.renderNode(ctx, item));

        // 恢复
        ctx.restore();
    }
    /**
     * 预渲染批处理节点
     * @param ctx 
     * @param param1 
     */
    public static preRenderBatch(node: BatchAny): void {
        const
            {
                sample,
                offscreen
            } = node;

        // 预渲染批处理节点
        sample instanceof Batch && this.preRenderBatch(sample);

        // 验证
        if (offscreen.complate || !offscreen.valid()) return;

        const
            {
                size,
                rules,
            } = node,
            ctx = offscreen.obtainCtx()!;

        // 检查尺寸
        if (!size.valid()) return;

        // 应用尺寸
        offscreen.applySize(size);
        // 禁用图像平滑，保证纹理清晰
        ctx.imageSmoothingEnabled = false;

        // 遍历规则
        for (const rule of rules as BaseCTXNodeRule[]) {
            const config = TransformUtils.generateByRule(rule, sample);

            // 应用规则矩阵
            TransformUtils.transform(ctx, config);

            if (sample instanceof Batch) {
                // 绘制纹理
                ctx.drawImage(sample.offscreen.canvas, 0, 0);
            }
            else if (sample instanceof BaseCTXNode) {
                // 绘制样本
                this.renderNode(ctx, sample, {
                    draw: (_, item) => {
                        if (item === sample) {
                            // 应用规则矩阵
                            TransformUtils.transform(ctx, config);
                            // 绘制
                            item.draw(ctx, (rule as DrawCTXNodeRule).style);
                        }
                        else item.draw(ctx);
                    }
                });
            }
        }

        // 标记为已完成
        Object.assign(offscreen, { complate: true });
    }
    /**
     * 渲染场景
     * @param scene 
     */
    public renderScene(scene: Scene): void {
        const {
            ctx
        } = this;

        ctx && CanvasRenderer.renderNode(ctx, scene);
    }

    /**
     * 销毁
     */
    public destroy(): void { }

}

interface IConfig {
    /**
     * 画布上下文
     */
    ctx?: Canvas.Context2D;
}