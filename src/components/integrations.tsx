import { cn } from "@/lib/utils";
import Image from "next/image";

export default function Integrations() {
  return (
    <div className="mx-auto max-w-5xl px-6 group mt-12">
      <div className="mx-auto mb-2 flex w-fit justify-center gap-2">
        <IntegrationCard>
          <Image
            src={"/assets/drive.webp"}
            width={32}
            height={32}
            className="object-contain"
            alt="Google Drive Integration"
            unoptimized
          />
        </IntegrationCard>
        <IntegrationCard>
          <Image
            src={"/assets/excel.webp"}
            width={32}
            height={32}
            className="object-contain"
            alt="MS Excel Integration"
            unoptimized
          />
        </IntegrationCard>
      </div>
      <div className="mx-auto my-2 flex w-fit justify-center gap-2">
        <IntegrationCard>
          <Image
            src={"/assets/onedrive.webp"}
            width={32}
            height={32}
            className="object-contain"
            alt="OneDrive Integration"
            unoptimized
          />
        </IntegrationCard>
        <IntegrationCard>
          <Image
            src={"/assets/word.webp"}
            width={32}
            height={32}
            className="object-contain"
            alt="MS Word Integration"
            unoptimized
          />
        </IntegrationCard>
        <IntegrationCard>
          <Image
            src={"/assets/pdf.webp"}
            width={32}
            height={32}
            className="object-contain"
            alt="PDF Integration"
            unoptimized
          />
        </IntegrationCard>
      </div>

      <div className="mx-auto flex w-fit justify-center gap-2">
        <IntegrationCard>
          <Image
            src={"/assets/powerpoint.webp"}
            width={32}
            height={32}
            className="object-contain"
            alt="MS PowerPoint Integration"
            unoptimized
          />
        </IntegrationCard>

        <IntegrationCard>
          <Image
            src={"/assets/sheets.webp"}
            width={32}
            height={32}
            className="object-contain"
            alt="Google Sheets Integration"
            unoptimized
          />
        </IntegrationCard>
      </div>
    </div>
  );
}

const IntegrationCard = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "bg-gradient-to-b group-hover:scale-105 transition-all border border-zinc-200 grid place-items-center from-zinc-200/75 via-white to-white [&>*]:size-6 shadow-md size-12 rounded-full",
        className,
      )}
    >
      {children}
    </div>
  );
};
