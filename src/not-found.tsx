import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("pageNotFound");
  return (
    <div className="w-full h-screen flex flex-col justify-center items-center space-y-3">
      <h2>{t("notAvailable")}</h2>
      <Link href="/">
        <Button>{t("homepage")}</Button>
      </Link>
    </div>
  );
}
