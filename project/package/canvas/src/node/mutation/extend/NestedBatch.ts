import Batch, { BatchAny, BatchRule } from "../Batch";

/**
 * 嵌套批处理
 */
export default class NestedBatch<T extends BatchAny> extends Batch<T, BatchRule<T["rules"][number]>> { }