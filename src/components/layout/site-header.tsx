import { BookIcon } from "@/components/icons";
import { SITE_NAME } from "@/data";
import FontPicker from "./font-picker";
import ThemeSwitch from "./theme-switch";

export default function SiteHeader() {
  return (
    <header className="v-column flex items-center justify-between pt-6 sm:pt-14.5">
      <p className="text-muted">
        <BookIcon className="-my-px -ml-px h-8.5 w-auto sm:h-9.5" />
        <span className="sr-only">{SITE_NAME}</span>
      </p>
      <div className="flex items-center">
        <FontPicker />
        <span className="mx-4 h-8 border-l border-divider sm:mx-6.5" />
        <ThemeSwitch />
      </div>
    </header>
  );
}
