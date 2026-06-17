import { DeviceStore } from "@r/react/store/redux/preset/Device";
import BaseDeviceData from "../Base";

/**
 * 移动设备数据
 */
export default class MobileDeviceData extends BaseDeviceData {
    constructor() {
        super();
        Object.assign(this, {
            ...DeviceStore.instance.getState(),
            ios: true,
            pad: false,
            mobile: true,
            android: true,
            desktop: false,
        } as Partial<this>);
    }
}
