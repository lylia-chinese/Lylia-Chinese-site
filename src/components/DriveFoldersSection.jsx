export default function DriveFoldersSection() {
  const publicFolderId = "1drTxPwAK7W7prJA7upX5Q4VEP2eC-iyc";
  const privateFolderId = "1Fh3ESfeYyTgVRaEki51w13db4R2Q22Q5";

  return (
    <section id="hsk-folders" className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold">Tài liệu chung HSK 1–4</h2>
        <p className="text-sm text-neutral-600 mb-3">
          Giáo trình và slide tham khảo (mọi người đều xem được).
        </p>
        <iframe
          src={`https://drive.google.com/embeddedfolderview?id=${publicFolderId}#list`}
          title="Tài liệu chung HSK 1-4"
          className="w-full h-[420px] rounded-xl border border-neutral-200 bg-white"
        />
      </div>

      <div>
        <h2 className="text-2xl font-semibold">Khu vực học viên</h2>
        <p className="text-sm text-neutral-600 mb-3">
          Video giảng bài, đề kiểm tra và file ôn tập (chỉ người được cấp quyền mới xem được).
        </p>
        <iframe
          src={`https://drive.google.com/embeddedfolderview?id=${privateFolderId}#list`}
          title="Khu vực học viên"
          className="w-full h-[420px] rounded-xl border border-neutral-200 bg-white"
        />
      </div>
    </section>
  );
}
