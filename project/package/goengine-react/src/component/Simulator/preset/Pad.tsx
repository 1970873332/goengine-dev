import ViewComponent, {
    ViewComponentProps,
    ViewComponentState,
} from "@goengine/react/src/component/View";
import { ReactNode } from "react";
import DeviceSimulator, { DeviceSimulatorProps } from "../common/Device";
import PadDeviceData from "../data/device/common/Pad";

/**
 * pad端
 */
export default class PadSimulator extends ViewComponent<
    IProps,
    ViewComponentState
> {
    public static readonly simulatorProps: DeviceSimulatorProps = {
        scale: 1,
        width: 800,
        height: 480,
        device: new PadDeviceData(),
    };

    render(): ReactNode {
        return (
            <DeviceSimulator
                {...PadSimulator.simulatorProps}
                {...this.mergerProps}
            />
        );
    }
}

interface IProps extends ViewComponentProps, Partial<DeviceSimulatorProps> {}
