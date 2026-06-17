import { DeviceStore } from "@r/react/store/redux/preset/Device";
import BaseDeviceData from "../Base";

/**
 * 桌面设备数据
 */
export default class DesktopDeviceData extends BaseDeviceData {
    constructor() {
        super();
        Object.assign(this, {
            ...DeviceStore.instance.getState(),
            pad: false,
            mobile: false,
            desktop: true,
        } as Partial<this>);
    }
}
