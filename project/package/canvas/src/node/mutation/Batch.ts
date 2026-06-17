import OffscreenCanvasObject from "@r/web/object/OffscreenCanvas";
import BaseCTXNode, { BaseCTXNodeAny, BaseCTXNodeConfig, BaseCTXNodeEvent, BaseCTXNodeRule } from "../Base";

/**
 * 批处理节点
 */
export default class Batch<T extends BaseCTXNodeAny, R extends BaseCTXNodeRule> extends BaseCTXNode<IConfig<R>, IEvent> {

    /**
     * @param sample 样本 
     * @param config 配置
     */
    constructor(public sample: T, config?: IConfig<R>) {
        super();

        sample.bindParent(this);

        config && this.setConfig(config);
    }

    /**
     * 规则
    */
    public readonly rules: R[] = [];
    /**
     * 离屏
     */
    public readonly offscreen = new OffscreenCanvasObject("2d");

    public setConfig(config: IConfig<R>): void {
        super.setConfig(config);

        const {
            rules = this.rules,
        } = config;

        Object.assign(this, {
            rules,
        });
    }

    public updateWorldMatrix(): void {
        super.updateWorldMatrix();

        this.sample.updateWorldMatrix();
    }

    public copy(target: this, silence?: boolean): this {
        const {
            rules,
            sample
        } = target;

        Object.assign(this, {
            rules,
            sample
        });

        return super.copy(target, silence);
    }

    public destroy(depth?: boolean): void {
        super.destroy();

        if (depth) {
            this.sample.destroy();
        }

        this.offscreen.destroy();

        Object.assign(this, {
            rules: void 0,
            sample: void 0,
            offscreen: void 0,
        });
    }

}

interface IConfig<R extends BaseCTXNodeRule> extends BaseCTXNodeConfig, Partial<Pick<Batch<any, R>, "rules">> { }

interface IEvent extends BaseCTXNodeEvent { }

interface IRule<R extends BaseCTXNodeRule> extends BaseCTXNodeRule, Partial<Pick<Batch<any, R>, "rules">> { }

type IAny = Batch<any, any>;

export {
    IAny as BatchAny,
    IRule as BatchRule
};

