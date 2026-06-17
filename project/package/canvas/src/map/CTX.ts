import Scene from "@r/canvas/node/wrap/Scene";
import CanvasRenderer from "@r/canvas/render/Canvas";
import CanvasComponent, { CanvasComponentEvent } from "@r/core/component/draw/Canvas";

/**
 * 2D画布场景
 */
export default abstract class CTXMap extends CanvasComponent<IEvent> {

    constructor(canvas: HTMLCanvasElement, config?: CanvasRenderingContext2DSettings) {
        super(canvas, "2d", {
            alpha: true,
            antialias: true,
            ...config
        });
    }
    /**
     * 画布渲染器
     */
    public canvasRenderer = new CanvasRenderer({ ctx: this.ctx });
    /**
     * 场景根节点
     */
    public scene = new Scene();

    protected update(time: DOMHighResTimeStamp): void {
        super.update(time);
        this.clear();
        this.canvasRenderer.renderScene(this.scene);
    }

    public destroy(): void {
        super.destroy();

        this.scene.destroy();
        this.canvasRenderer.destroy();
    }
}

interface IEvent extends CanvasComponentEvent { }
