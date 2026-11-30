// `cursor/canvas` is provided by the Cursor canvas runtime, not by an npm package.
// Next.js typechecks every included TSX file, so the demo canvases need this local shape.
declare module "cursor/canvas" {
  import type { CSSProperties, ReactNode } from "react";

  export function useState<T>(
    initial: T,
  ): [T, (action: T | ((prev: T) => T)) => void];

  export function useCanvasState<T>(
    key: string,
    defaultValue: T,
  ): [T, (action: T | ((prev: T) => T)) => void];

  export type CanvasHostTheme = {
    bg: { editor: string; chrome: string; elevated: string };
    fill: { primary: string; secondary: string; tertiary: string; quaternary: string };
    stroke: { primary: string; secondary: string; tertiary: string };
    text: {
      primary: string;
      secondary: string;
      tertiary: string;
      quaternary: string;
      link: string;
      onAccent: string;
    };
    accent: { primary: string; control: string };
  };

  export function useHostTheme(): CanvasHostTheme;

  export function Stack(props: {
    children?: ReactNode;
    gap?: number;
    style?: CSSProperties;
  }): ReactNode;

  export function Row(props: {
    children?: ReactNode;
    gap?: number;
    align?: "start" | "center" | "end" | "stretch";
    justify?: "start" | "center" | "end" | "space-between";
    wrap?: boolean;
    style?: CSSProperties;
  }): ReactNode;

  export function Grid(props: {
    children?: ReactNode;
    columns: number | string;
    gap?: number;
    align?: "start" | "center" | "end" | "stretch";
    style?: CSSProperties;
  }): ReactNode;

  export function Spacer(): ReactNode;
  export function Divider(props?: { style?: CSSProperties }): ReactNode;

  export function H1(props: { children?: ReactNode; style?: CSSProperties }): ReactNode;
  export function H2(props: { children?: ReactNode; style?: CSSProperties }): ReactNode;
  export function H3(props: { children?: ReactNode; style?: CSSProperties }): ReactNode;

  export function Text(props: {
    children?: ReactNode;
    tone?: "primary" | "secondary" | "tertiary" | "quaternary";
    size?: "body" | "small";
    as?: "p" | "span";
    weight?: "normal" | "medium" | "semibold" | "bold";
    italic?: boolean;
    truncate?: boolean | "start" | "end";
    style?: CSSProperties;
  }): ReactNode;

  export function Code(props: { children?: ReactNode; style?: CSSProperties }): ReactNode;

  export function Card(props: {
    children?: ReactNode;
    variant?: "default" | "borderless";
    style?: CSSProperties;
  }): ReactNode;

  export function CardHeader(props: {
    children?: ReactNode;
    trailing?: ReactNode;
    style?: CSSProperties;
  }): ReactNode;

  export function CardBody(props: { children?: ReactNode; style?: CSSProperties }): ReactNode;

  export function Button(props: {
    children?: ReactNode;
    variant?: "primary" | "secondary" | "ghost";
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    style?: CSSProperties;
    onClick?: () => void;
  }): ReactNode;

  export function Checkbox(props: {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    disabled?: boolean;
    label?: ReactNode;
    style?: CSSProperties;
  }): ReactNode;

  export function Callout(props: {
    children?: ReactNode;
    tone?: "info" | "success" | "warning" | "danger" | "neutral";
    title?: ReactNode;
    style?: CSSProperties;
  }): ReactNode;

  export function Stat(props: {
    value: ReactNode;
    label: string;
    tone?: "success" | "danger" | "warning" | "info";
    style?: CSSProperties;
  }): ReactNode;
}
