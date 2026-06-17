import { LinkUtils } from "@r/web/util/Link";
import {
    Component,
    createRef,
    Fragment,
    ReactNode,
    RefObject,
    Suspense,
} from "react";
import {
    HashRouter,
    Link,
    LinkProps,
    Navigate,
    Route as RouteDom,
    Routes,
} from "react-router-dom";
import { Route, RouteConfig, RouteObject } from "./Config";

/**
 * React路由实例
 */
export default class RouterComponent extends Component<IProps, IState> {
    constructor(props: IProps) {
        super(props);
        const {
            title = document.title
        } = this.config;

        document.title = title;
    }

    state: Readonly<IState> = {
        routes: this.config.routes,
        rule: this.config.rule,
    };

    /**
     * 路由
     */
    protected linkRef: RefObject<HTMLAnchorElement | null> = createRef();

    /**
     * 配置
     */
    public get config(): IProps["config"] {
        return this.props.config;
    }
    /**
     * body
     */
    public get body(): Route["body"] {
        return this.state.rule.body;
    }
    /**
     * query
     */
    public get query(): Route["query"] {
        return this.state.rule.query;
    }
    /**
     * 格式化路由参数
     */
    protected get formatlinkProps(): LinkProps {
        const { query, body, to, ...Rest } = this.state.rule,
            result: LinkProps = {
                ...Rest,
                to: to ?? this.config.rule.to,
            };
        return result;
    }

    /**
     * 解构路由
     * @param item
     * @returns
     */
    protected deconstrusctionRoutes(item: RouteObject[]): ReactNode {
        return item.map(
            (
                { path, element, children, loseNode, Component },
                index,
            ) => {
                return (
                    <Fragment key={index}>
                        {element && (
                            <RouteDom key={path} path={path} element={element}>
                                {children &&
                                    this.deconstrusctionRoutes(children)}
                            </RouteDom>
                        )}
                        {Component && (
                            <RouteDom
                                key={path}
                                path={path}
                                element={
                                    <Suspense
                                        fallback={this.config.loadingNode}
                                    >
                                        <Component />
                                    </Suspense>
                                }
                            />
                        )}
                        {!!loseNode && (
                            <RouteDom
                                path="*"
                                element={this.config.loseNode}
                            />
                        )}
                    </Fragment>
                );
            },
        );
    }

    render(): ReactNode {
        return (
            <HashRouter>
                <Link
                    ref={this.linkRef}
                    className="hidden"
                    {...this.formatlinkProps}
                />
                <Routes>
                    {this.deconstrusctionRoutes(this.state.routes)}
                    <RouteDom
                        path="/*"
                        element={<Navigate to={this.config.rule.to} />}
                    />
                </Routes>
            </HashRouter>
        );
    }

    /**
     * 格式化
     */
    public format(to?: LinkProps["to"]): string {
        if (typeof to === "string") return to;
        const path: string | undefined = to?.pathname ?? to?.hash;
        if (typeof path !== "string") return this.format(this.config.rule.to);
        if (path.match(/\?/)) return path;
        return `${path}${to?.search?.match(/\?/) && "?"}${to?.search}`;
    }
    /**
     * 路由重定向
     */
    protected redirectRouter(): void {
        if (!this.config.redirect) return;
        const routePath: string = `/${LinkUtils.hashRoutes.join("/")}`,
            findTargetRoute: RouteObject | undefined =
                this.state.routes.find((item) => item.path === routePath);
        const config: Route = {
            ...this.config.rule,
            body: { from: routePath },
        },
            redirect: RouteObject["redirect"] = findTargetRoute?.redirect;
        switch (typeof redirect) {
            case "boolean":
                redirect && this.to(config);
                break;
            case "string":
                this.to({ ...config, to: redirect });
                break;
            default:
                this.to(config);
                break;
        }
    }
    /**
     * 路由跳转
     * @param rule
     */
    public to(rule: Route): void {
        const findTargetRoute: RouteObject | undefined =
            this.state.routes.find(
                (item) =>
                    item.path?.split("?")[0] ===
                    this.format(rule.to)?.split("?")[0],
            ),
            redirect: RouteObject["redirect"] | undefined =
                findTargetRoute?.redirect;
        if (
            typeof redirect === "string" &&
            findTargetRoute?.mandatoryRedirect &&
            redirect !== this.format(this.state.rule.to)
        ) {
            rule = { ...this.state.rule, ...rule, to: redirect };
        }
        const routePath: string = `/${LinkUtils.hashRoutes.join("/")}`,
            { body, query, ...Rest } = { ...this.config.rule, ...rule },
            to: string = this.format(Rest.to);
        if (typeof query === "object")
            Rest.to = to.match(/\?/)
                ? to
                : `${to}?${LinkUtils.generateQuery(query)}`;
        this.setState(
            { rule: { ...Rest, query, body: { ...body, from: routePath } } },
            () => {
                this.linkRef.current?.click();
            },
        );
    }
    /**
     * 添加路由
     * @param route
     */
    public addRoute(route: RouteObject, target?: string[]): void {
        const recursionRoutes = (
            routes: RouteObject[],
            targets: string[],
            index: number,
        ): RouteObject[] => {
            return routes.map((item) => {
                if (item.path === targets[index]) {
                    if (!targets[index + 1]) {
                        return {
                            ...item,
                            children: [route, ...(item.children ?? [])],
                        } as RouteObject;
                    } else if (item.children) {
                        return {
                            ...item,
                            children: recursionRoutes(
                                item.children,
                                targets,
                                index + 1,
                            ),
                        } satisfies RouteObject;
                    }
                }
                return item;
            });
        };
        this.setState({
            routes: target
                ? recursionRoutes(this.state.routes, target, 0)
                : [route, ...this.state.routes],
        });
    }
    /**
     * 路由改变
     */
    protected changed(): void {
        window.dispatchEvent(new CustomEvent("changeRoute", { detail: this.state.rule }));
    }

    componentDidMount(): void {
        this.redirectRouter();
    }

    componentDidUpdate(
        prevProps: Readonly<{}>,
        prevState: Readonly<IState>,
        snapshot?: any,
    ): void {
        prevState.rule !== this.state.rule && this.changed();
    }
}

interface IState {
    /**
     * 路由
     */
    routes: RouteObject[];
    /**
     * 路由器
     */
    rule: Route;
}

interface IProps {
    /**
     * 路由配置
     */
    config: typeof RouteConfig;
}

export { IProps as RouterProps, IState as RouterState };

