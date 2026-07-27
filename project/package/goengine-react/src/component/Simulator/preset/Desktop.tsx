import ViewComponent, {
    ViewComponentProps,
    ViewComponentState,
} from "@goengine/react/src/component/View";
import { ReactNode } from "react";
import DeviceSimulator, { DeviceSimulatorProps } from "../common/Device";
import DesktopDeviceData from "../data/device/common/Desktop";

/**
 * 桌面端
 */
export default class DesktopSimulator extends ViewComponent<
    IProps,
    ViewComponentState
> {
    public static readonly simulatorProps: DeviceSimulatorProps = {
        scale: 0.5,
        width: 1920,
        height: 1080,
        device: new DesktopDeviceData(),
    };

    render(): ReactNode {
        return (
            <DeviceSimulator
                title="桌面端"
                {...DesktopSimulator.simulatorProps}
                {...this.mergerProps}
            />
        );
    }
}

interface IProps extends ViewComponentProps, Partial<DeviceSimulatorProps> {}
