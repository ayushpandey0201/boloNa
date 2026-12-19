import Diary from "@/components/Diary";

export default async function DiaryPage({ params }: { params: Promise<{ phone: string }> }) {
  const { phone } = await params;
  return <Diary phone={decodeURIComponent(phone)} />;
}
