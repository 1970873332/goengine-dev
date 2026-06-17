import { RouteConfig as BaseRouteConfig, RouteObject as BaseRouteObject } from "@r/web/router/Config";
import { ReactNode } from "react";
import { LinkProps, RouteObject } from "react-router-dom";
/**
 * React路由配置
 */
export abstract class RouteConfig extends BaseRouteConfig {
    /**
     * 规则
     */
    public static readonly rule: LinkProps = { to: "/", replace: true };

    /**
     * 路由
     */
    public static get routes(): TRouteObject[] {
        return [];
    }
    /**
     * 404页面
     */
    public static get loseNode(): ReactNode {
        return <div children={"404"} />;
    }
    /**
     * 页面加载中
     */
    public static get loadingNode(): ReactNode {
        return <div children={"加载中..."} />;
    }
}

interface IEvent {
    /**
     * 路由变动
     */
    changRoute: IRoute;
}

interface IRoute extends Partial<LinkProps> {
    query?: Record<string, string>;
    body?: Record<string, unknown> & {
        /**
         * 来源
         */
        from?: string;
    };
}

type TRouteObject = RouteObject &
    BaseRouteObject & {
        /**
         * 子项
         */
        children?: TRouteObject[];
        /**
         * 404
         */
        loseNode?: ReactNode;
        /**
         * loading
         */
        loadingNode?: ReactNode;
    };

export {
    IRoute as Route,
    IEvent as RouteEvent,
    TRouteObject as RouteObject
};

