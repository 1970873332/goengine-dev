import { Store, legacy_createStore } from "redux";

/**
 * 基础store
 */
export default class BaseStore<
    S extends {},
    T extends {},
> {
    /**
     * 初始化
     * @returns
     */
    public static init(): IStoreAny {
        const store = new this();
        return this.load(store);
    }
    /**
     * 加载
     * @param store
     * @returns
     */
    public static load(store: IAny): IStoreAny {
        return legacy_createStore(store.todoReducer.bind(store, store.state));
    }

    /**
     * 初始状态
     */
    protected declare state: S;

    /**
     * 代办
     * @param state
     * @param action
     * @returns
     */
    protected todoReducer(state: S, action: IAction<T>): S {
        return state;
    }
}

interface IAction<
    T extends Record<string, any>,
    K extends keyof T = keyof T,
> {
    type: K;
    data: T[K];
    callback?: (data: T[K]) => void;
}

type IAny = BaseStore<any, any>;

type IStoreAny = Store<any, any>;

export { IAction as BaseStoreAction, IAny as BaseStoreAny, IStoreAny as StoreAny };

