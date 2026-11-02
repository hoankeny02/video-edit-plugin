/** Mã nguồn dự án video thành phẩm bên ngoài (symlink workbench/proj → <dự án>/src, bí danh Vite/webpack @proj).
 *  Khai báo là module any: dự án video thành phẩm không tham gia kiểm tra nghiêm ngặt tsc của dự án này — mã nguồn dự án lấy chính nó làm chuẩn. */
declare module "@proj/*";

/** Mã nguồn demo của thẻ cảnh quay (workbench/demosrc → ../demos, bí danh @demos).
 *  Cũng không tham gia kiểm tra nghiêm ngặt tsc: mã nguồn demo do cổng tsc riêng của repo canh giữ. */
declare module "@demos/*";
