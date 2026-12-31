import { redirectToLocale, type EntryProps } from "../../redirectToLocale";

export default function PlaytestFormIndexPage(props: EntryProps) {
  return redirectToLocale(props, "playtest");
}
