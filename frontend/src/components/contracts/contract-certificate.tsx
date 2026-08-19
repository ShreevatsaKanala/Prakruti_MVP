import { CropIcon } from "@/components/icons/crop-icons";
import { Card } from "@/components/ui/card";

export function ContractCertificate({
  contractId,
  crop,
  farmer,
  buyer,
  quantityQuintals,
  pricePerQuintal,
  dates,
}: {
  contractId: string;
  crop: string;
  farmer: string;
  buyer: string;
  quantityQuintals: number;
  pricePerQuintal: number;
  dates: string;
}) {
  return (
    <Card className="relative overflow-hidden border-2 border-[var(--prakruti-green)]/40 bg-[linear-gradient(180deg,#f7fbf6,#fff)] p-6">
      <div className="absolute right-4 top-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--prakruti-gold)] text-[10px] font-bold uppercase tracking-wide text-[var(--prakruti-gold)]">
        Seal
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--prakruti-green)]">
        Forward contract certificate
      </p>
      <div className="mt-3 flex items-center gap-2">
        <CropIcon crop={crop} size={28} />
        <h2 className="text-xl font-bold capitalize">{crop} supply agreement</h2>
      </div>
      <p className="mt-1 font-mono text-xs text-[var(--prakruti-grey-mid)]">ID {contractId}</p>
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Farmer</dt>
          <dd className="font-semibold">{farmer}</dd>
        </div>
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Buyer</dt>
          <dd className="font-semibold">{buyer}</dd>
        </div>
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Quantity</dt>
          <dd>{quantityQuintals} quintals</dd>
        </div>
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Agreed price</dt>
          <dd className="font-bold">₹{pricePerQuintal.toLocaleString("en-IN")}/q</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-[var(--prakruti-grey-mid)]">Delivery window</dt>
          <dd>{dates}</dd>
        </div>
      </dl>
      <p className="mt-5 text-center text-[11px] uppercase tracking-[0.16em] text-[var(--prakruti-grey-mid)]">
        Accepted by both parties · Prakruti
      </p>
    </Card>
  );
}
