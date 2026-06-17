import CTXMap from "@r/canvas/map/CTX";
import HitMod, { HitModNode } from "@r/canvas/mod/Hit";
import Scroll from "@r/canvas/node/component/Scroll";
import Batch from "@r/canvas/node/mutation/Batch";
import Rect, { RectRule } from "@r/canvas/node/shape/Rect";
import CanvasRenderer from "@r/canvas/render/Canvas";
import { CheckUtils } from "@r/canvas/util/Check";
import { TransformUtils } from "@r/canvas/util/Transform";
import Vector2 from "@r/core/object/math/vector/Vector2";
import { EventState } from "@r/core/supplement/Event";
import { GridUtils } from "@r/core/util/Grid";
import Interaction from "@r/web/control/Interaction";

/**
 * 批处理地图
 */
export default class BatchMap extends CTXMap {

    constructor(canvas: HTMLCanvasElement) {
        super(canvas);
    }

    /**
     * 交互
     */
    private interaction = new Interaction(this.canvas);
    /**
     * 命中模块
     */
    private hitMod = new HitMod(this.interaction);
    /**
     * 滚动组件
     */
    private scroll = new Scroll(new HitMod(this.interaction), {
        // equalBorder: { strokeStyle: "red" },
        // group: {
        //     equalBorder: { strokeStyle: "blue" }
        // },
        slide: {
            mode: "inertia",
            constraint: "bound",
            direction: Vector2.one(),
            damping: Vector2.fromScalar(50)
        }
    });
    /**
     * 单元矩形
     */
    private readonly unitRect = new Rect({
        size: Vector2.fromScalar(128),
        // equalBorder: { strokeStyle: "white" }
    });
    /**
     * 批处理
     */
    private readonly batch = new Batch<Rect, RectRule>(this.unitRect);
    /**
     * 命中事件状态
     */
    private hitEventState = new EventState(this.hitMod, "active", this.handleHit.bind(this));

    /**
     * 初始化规则
     */
    private initRules(): void {
        const
            {
                batch,
            } = this,
            {
                size,
                rules,
                sample
            } = batch,
            { width, height } =
                // 构建规则
                GridUtils.buildSqrt(100, sample.size, (index, position) => {
                    const rule: typeof rules[number] = {
                        position,
                        style: {
                            fillStyle: `hsl(${Math.random() * 360}, 100%, 50%)`
                        }
                    };

                    // 设置规则
                    rules[index] = rule;
                });

        // 设置尺寸
        size.set(width, height);
        // 预渲染批处理
        CanvasRenderer.preRenderBatch(batch);
    }
    /**
     * 更新批处理
     * @param param0 
     */
    private updateBatch({ x, y }: Vector2): void {
        const {
            rules,
            sample,
            worldMatrix
        } = this.batch;

        for (const rule of rules.toReversed()) {
            const
                config = TransformUtils.generateByRule(rule, sample, worldMatrix),
                hit = CheckUtils.checkHitSample({ x, y }, config, sample);

            if (!hit) continue;

            rule.style = {
                fillStyle: "white"
            }

            break;
        }
    }
    /**
     * 处理命中
     */
    private handleHit({ detail: { type, node, offset } }: CustomEvent<HitModNode>): void {
        switch (type) {
            case "move":
                node === this.batch && this.updateBatch(offset);
                break;
        }
    }

    protected init(): void {
        const
            {
                scene,
                batch,
                scroll
            } = this,
            {
                group
            } = scroll;

        // 初始化规则
        this.initRules();
        // 组适配
        group.adapt(batch);
        // 添加滚动组件
        scene.add(scroll);
    }

    protected update(time: DOMHighResTimeStamp): void {
        super.update(time);

        this.unitRect.rotation.z += 0.01;
        this.batch.offscreen.complate = false;
    }

    protected addEvents(): void {
        super.addEvents();

        const {
            batch,
            hitEventState,
            hitMod: {
                moveNodes
            },
        } = this;

        // 添加移动节点监听
        moveNodes.add(batch);
        // 激活事件监听
        hitEventState.wake();
    }

    public resize(): void {
        super.resize();

        const {
            width,
            height,
            halfWidth,
            halfHeight,
            scroll: {
                size,
                position
            }
        } = this;

        // 设置滚动尺寸
        size.set(width, height);
        // 剧中滚动位置
        position.set(halfWidth - size.width / 2, halfHeight - size.height / 2);
    }

    public destroy(): void {
        super.destroy();

        this.hitEventState.break();

        this.hitMod.destroy();
        this.interaction.destroy();

        this.unitRect.destroy();
    }
}