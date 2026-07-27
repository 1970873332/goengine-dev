import ViewComponent, {
    ViewComponentProps,
    ViewComponentState,
} from "@goengine/react/src/component/View";
import { ReactNode } from "react";
import DeviceSimulator, { DeviceSimulatorProps } from "../common/Device";
import MobileDeviceData from "../data/device/common/Mobile";

/**
 * 移动端
 */
export default class MobileSimulator extends ViewComponent<
    IProps,
    ViewComponentState
> {
    public static readonly simulatorProps: DeviceSimulatorProps = {
        scale: 1,
        width: 390,
        height: 844,
        device: new MobileDeviceData(),
    };

    render(): ReactNode {
        return (
            <DeviceSimulator
                title="移动端"
                {...MobileSimulator.simulatorProps}
                {...this.mergerProps}
            />
        );
    }
}

interface IProps extends ViewComponentProps, Partial<DeviceSimulatorProps> {}
