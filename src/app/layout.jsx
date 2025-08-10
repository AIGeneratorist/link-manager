import {ToastContainer} from "react-toastify";
import "./globals.css";

export const metadata = {
	title: "Link Manager",
	description: "A full-stack application that stores and manages links from the web"
};

export default function RootLayout({children}) {
	return (
		<html lang="en">
			<body>
				{children}
				<ToastContainer toastClassName="toast" theme="dark" />
			</body>
		</html>
	);
}
