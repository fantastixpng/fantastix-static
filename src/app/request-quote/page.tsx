import Layout from "@/components/Layout/Layout";

export const metadata = { title: "Request Quote" };

export default function QuotePage() {
  return (
    <Layout>
      <section>
        <div className="container">
          <div className="row">
            <div className="col">
              <h1>Request a Quote</h1>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
