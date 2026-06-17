import { DeviceStoreState } from "@r/react/store/redux/preset/Device";

/**
 * 设备数据基类
 */
export default abstract class BaseDeviceData implements DeviceStoreState {
    public declare  pad: boolean;
    public declare  ios: boolean;
    public declare  mobile: boolean;
    public declare  wechat: boolean;
    public declare  android: boolean;
    public declare  desktop: boolean;
    public declare  landscape: boolean;
}
