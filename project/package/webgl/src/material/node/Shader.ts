import IdentityComponent from "@r/core/component/Identity";
import { UniformType } from "@r/webgl/GLSL";
import { DEFAULT_FRAG } from "@r/webgl/glsl/fragment/Index";
import { DEFAULT_VERT } from "@r/webgl/glsl/vertex/Index";
import BaseMaterial, { BaseMaterialEvent, MaterialConfig } from "../Base";

/**
 * 着色器材质
 */
export default class ShaderMaterial<
    T extends IUniforms
> extends BaseMaterial<IConfig<T>, IEvent> {
    /**
     * uniforms
     */
    public readonly uniforms: Partial<T> = {};
    /**
     * 顶点着色器
     */
    public readonly vertex = new IdentityComponent(DEFAULT_VERT);
    /**
     * 片元着色器
     */
    public readonly fragment = new IdentityComponent(DEFAULT_FRAG);

    public setConfig(config: IConfig<T>): void {
        super.setConfig(config);

        const {
            vertex,
            fragment,
            uniforms
        } = config;

        Object.assign(this, { uniforms });

        vertex && this.vertex.updateChar(vertex);
        fragment && this.fragment.updateChar(fragment);
    }
}

interface IConfig<T extends IUniforms> extends MaterialConfig {
    /**
     * uniforms
     */
    uniforms: T;
    /**
     * 顶点着色器
     */
    vertex?: string;
    /**
     * 片元着色器
     */
    fragment?: string;
}

interface IEvent extends BaseMaterialEvent { }

interface IAttribute {
    /**
     * 类型
     */
    type: UniformType;
    /**
     * 值
     */
    value: unknown;
}

interface IUniforms extends Record<string, IAttribute> { }

export { IUniforms as ShaderMaterialUniform };

