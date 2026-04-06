"use client";
import { useNode } from "@craftjs/core";

//import { type ColorResult, SketchPicker } from "react-color"; TODO: Uninstall this package

interface IContainerProps {
  children?: React.ReactNode;
}

export const ContainerComponent = ({ children }: IContainerProps) => {
  const {
    connectors: { connect },
  } = useNode((state) => ({
    selected: state.events.selected,
    dragged: state.events.dragged,
  }));

  return (
    <div
      id="ROOT"
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "2px",
      }}
      className="min-h-screen"
      ref={(dom) => {
        if (dom) connect(dom);
      }}
    >
      {children}
    </div>
  );
};

const ContainerSettings = () => {
  const {} = useNode((node) => ({
    height: node.data.props.height,
  }));

  return (
    <div className="w-full bg-red-200/0 mt-3 flex flex-col space-y-5"></div>
  );
};

ContainerComponent.craft = {
  props: {},
  related: {
    settings: ContainerSettings,
  },
};
