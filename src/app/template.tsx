import Layout from "../components/Layout/Layout";
import { PropsWithChildren } from "react";

export default function RootTemplate({ children }: PropsWithChildren) {
    return (
        <Layout>
            {children}
        </Layout>
    );
}
