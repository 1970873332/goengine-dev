import CTXMap from "@r/canvas/map/CTX";
import HitMod, { HitModNode } from "@r/canvas/mod/Hit";
import Scroll from "@r/canvas/node/component/Scroll";
import Batch, { BatchAny } from "@r/canvas/node/mutation/Batch";
import NestedBatch from "@r/canvas/node/mutation/extend/NestedBatch";
import Rect, { RectRule } from "@r/canvas/node/shape/Rect";
import CanvasRenderer from "@r/canvas/render/Canvas";
import { CheckUtils } from "@r/canvas/util/Check";
import { TransformConfig, TransformUtils } from "@r/canvas/util/Transform";
import Matrix4 from "@r/core/object/math/matrix/Matrix4";
import Vector2 from "@r/core/object/math/vector/Vector2";
import Vector3 from "@r/core/object/math/vector/Vector3";
import { EventState } from "@r/core/supplement/Event";
import { GridUtils } from "@r/core/util/Grid";
import Interaction from "@r/web/control/Interaction";

const
    // 单元尺寸
    UNIT_SIZE: number = 16,
    // 锚点缩放
    ANCHOR_SCALE: number = 0.9;

/**
 * 嵌套批处理地图
 */
export default class NestedBatchMap extends CTXMap {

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
        size: Vector2.fromScalar(UNIT_SIZE),
        scale: Vector3.fromScalar(ANCHOR_SCALE),
        anchor: Vector3.fromScalar(UNIT_SIZE * (1 - ANCHOR_SCALE) / -2),
    });
    /**
     * 组件-批处理
     */
    private readonly batchTemplate = new Batch<Rect, RectRule>(this.unitRect);
    /**
     * 组-批处理
     */
    private readonly batchGroup = new NestedBatch(this.batchTemplate);
    /**
     * 场景-批处理
     */
    private readonly batchScene = new NestedBatch(this.batchGroup);
    /**
     * 命中事件状态
     */
    private hitEventState = new EventState(this.hitMod, "active", this.handleHit.bind(this));

    /**
     * 初始化规则
     * @param batch 
     */
    private initRules<T extends BatchAny>(batch: T, callback?: (position: VectorObject.Vector2) => T["rules"][number]): void {
        const
            {
                size,
                rules,
                sample,
            } = batch,
            { width, height } =
                // 构建规则
                GridUtils.buildSqrt(100, sample.size, (index, position) => {
                    const rule: typeof rules[number] = callback?.(position) ?? {
                        position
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
     * 更新场景批处理
     * @param rule 
     */
    private updateBatch({ x, y }: Vector2): void {
        const sceneReuslt = this.obtainHitRuleConfig({ x, y }, this.batchScene);

        if (!sceneReuslt) return;

        const
            { config: groupConfig, rule: groupRule } = sceneReuslt,
            groupMatrix = TransformUtils.obtainMatrix(groupConfig),
            groupResult = this.obtainHitRuleConfig({ x, y }, this.batchGroup, groupMatrix);

        if (!groupResult) return;

        const
            { config: templateConfig, rule: templateRule } = groupResult,
            templateMatrix = TransformUtils.obtainMatrix(templateConfig),
            templateResult = this.obtainHitRuleConfig({ x, y }, this.batchTemplate, templateMatrix);

        if (!templateResult) return;

        const
            {
                batchScene: {
                    offscreen
                },
                batchTemplate: {
                    sample
                }
            } = this,
            {
                size: {
                    width,
                    height
                }
            } = sample,
            {
                rule
            } = templateResult,
            ctx = offscreen.obtainCtx()!;

        rule.style = {
            fillStyle: "white"
        }

        TransformUtils.transfroms(ctx, [
            TransformUtils.generateByRule(groupRule, this.batchGroup),
            TransformUtils.generateByRule(templateRule, this.batchTemplate),
            TransformUtils.generateByRule(rule, sample)
        ]);

        ctx.clearRect(0, 0, width, height);
        sample.draw(ctx, rule.style);
    }
    /**
     * 获取命中规则配置
     * @param param0 
     * @param node 
     * @param matrix 
     * @returns 
     */
    private obtainHitRuleConfig<T extends BatchAny>({ x, y }: VectorObject.Vector2, node: T, matrix?: Matrix4): { config: TransformConfig, rule: T["rules"][number] } | void {
        const {
            rules,
            sample,
            worldMatrix
        } = node;

        for (const rule of rules) {
            const
                config = TransformUtils.generateByRule(rule, sample, matrix ?? worldMatrix),
                hit = CheckUtils.checkHitSample({ x, y }, config, sample);

            if (!hit) continue;

            return { config, rule };
        }
    }

    protected init(): void {
        const
            {
                scene,
                scroll,
                batchGroup,
                batchScene,
                batchTemplate,
            } = this,
            {
                group
            } = scroll;

        // 初始化规则
        this.initRules(batchTemplate, position => ({ position, style: { fillStyle: `hsl(${Math.random() * 360}, 100%, 50%)` } }));
        this.initRules(batchGroup);
        this.initRules(batchScene);
        // 组适配
        group.adapt(batchScene);
        // 添加滚动组件
        scene.add(scroll);
    }
    /**
     * 处理命中
     */
    private handleHit({ detail: { type, node, offset } }: CustomEvent<HitModNode>): void {
        switch (type) {
            case "move":
                node === this.batchScene && this.updateBatch(offset);
                break;
        }
    }

    protected addEvents(): void {
        super.addEvents();
        const {
            batchScene,
            hitEventState,
            hitMod: {
                moveNodes
            },
        } = this;

        // 添加移动节点监听
        moveNodes.add(batchScene);
        // 激活命中事件状态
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
    }
}