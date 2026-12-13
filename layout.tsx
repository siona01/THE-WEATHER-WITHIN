import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Crystalline — Human × Snowflake',description:'An interactive study of individuality and connection. Same structure. Different paths. Different individuals.',icons:{icon:'/favicon.svg',shortcut:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
