import { redirectToLocale, type EntryProps } from "../../redirectToLocale";

export default function MarketingFormIndexPage(props: EntryProps) {
  return redirectToLocale(props, "marketing");
}
