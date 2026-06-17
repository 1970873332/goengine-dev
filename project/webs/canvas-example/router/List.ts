import { RouteObject } from "@r/vue/router/Config";

/** 示例列表 - 用于侧边栏显示 */
export default [
    { name: "Hit", icon: "👆", path: "/hit", component: () => import("../views/hit/Index.vue") },
    { name: "Batch", icon: "📦", path: "/batch", component: () => import("../views/batch/Index.vue") },
    { name: "Nested Batch", icon: "📦", path: "/nested_batch", component: () => import("../views/nested_batch/Index.vue") },
    { name: "Mobile Desktop", icon: "📱", path: "/mobile_desktop", component: () => import("../views/mobile_desktop/Index.vue") },
    { name: "Template", icon: "📦", path: "/template", component: () => import("../views/template/Index.vue") }
] satisfies ExampleItem[];

interface ExampleItem {
    name: string;
    icon: string;
    path: string;
    component: RouteObject["component"];
}