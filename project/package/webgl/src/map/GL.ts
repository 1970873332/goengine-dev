import CanvasComponent, { CanvasComponentEvent } from "@r/core/component/draw/Canvas";
import Scene from "@r/webgl/node/common/Scene";
import { CameraAny } from "../camera/Camera";
import WebglRenderer from "../render/Webgl";

/**
 * Webgl场景
 */
export default abstract class GLMap extends CanvasComponent<IEvent> {

    constructor(canvas: HTMLCanvasElement, config?: WebGLContextAttributes) {
        super(canvas, "webgl2", {
            alpha: true,
            depth: true,
            antialias: true,
            ...config
        });
    }
    /**
     * 相机
     */
    public declare camera: CameraAny;
    /**
     * 渲染器
     */
    public declare webglRenderer: WebglRenderer;
    /**
     * 场景
     */
    public scene = new Scene();

    public destroy(): void {
        super.destroy();

        this.scene.destroy();
        this.camera.destroy();
        this.webglRenderer.destroy();
    }
}

interface IEvent extends CanvasComponentEvent { }