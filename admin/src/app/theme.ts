import {
  ActionIcon,
  Alert,
  Anchor,
  Badge,
  Button,
  Card,
  createTheme,
  Input,
  Loader,
  Menu,
  mergeThemeOverrides,
  Modal,
  Pagination,
  Paper,
  SegmentedControl,
  Select,
  Table,
  Tooltip,
} from "@mantine/core";
import { theme as sharedTheme } from "@hubdigital/theme";
import inputClasses from "./input.module.css";
import tableClasses from "./table.module.css";

export const theme = mergeThemeOverrides(
  sharedTheme,
  createTheme({
    components: {
      Input: Input.extend({
        classNames: { input: inputClasses.input },
      }),
      Card: Card.extend({
        defaultProps: { radius: "lg", shadow: "xs" },
      }),
      Paper: Paper.extend({
        defaultProps: { radius: "lg" },
      }),
      Badge: Badge.extend({
        defaultProps: { radius: "sm", variant: "light" },
        styles: {
          root: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
        },
      }),
      Button: Button.extend({
        styles: { root: { fontWeight: 500 } },
      }),
      ActionIcon: ActionIcon.extend({
        defaultProps: { variant: "subtle", color: "gray" },
      }),
      Anchor: Anchor.extend({
        defaultProps: { underline: "hover" },
      }),
      Alert: Alert.extend({
        defaultProps: { radius: "md" },
        styles: { title: { fontWeight: 600 } },
      }),
      Modal: Modal.extend({
        defaultProps: {
          radius: "lg",
          overlayProps: { backgroundOpacity: 0.45, blur: 2 },
        },
        styles: { title: { fontWeight: 600 } },
      }),
      Menu: Menu.extend({
        defaultProps: { radius: "md", shadow: "md" },
      }),
      Select: Select.extend({
        defaultProps: { checkIconPosition: "right" },
      }),
      Tooltip: Tooltip.extend({
        defaultProps: { radius: "sm", withArrow: true, openDelay: 200 },
      }),
      SegmentedControl: SegmentedControl.extend({
        defaultProps: { radius: "md" },
      }),
      Pagination: Pagination.extend({
        defaultProps: { radius: "md", size: "sm" },
      }),
      Loader: Loader.extend({
        defaultProps: { type: "dots" },
      }),
      Table: Table.extend({
        classNames: { th: tableClasses.th, td: tableClasses.td },
      }),
    },
  }),
);
