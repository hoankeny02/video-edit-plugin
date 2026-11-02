import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles.css";

// Không bọc <React.StrictMode>: Workbench luôn chạy trên dev server (xuất cũng đi qua nó), StrictMode sẽ làm mỗi
// Remotion Player / ảnh thu nhỏ mount hai lần, màn đầu mười mấy cảnh 1080p nháy một lượt, người dùng thấy là "nháy".
ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
