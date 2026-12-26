import type { Metadata } from "next"
import { Container } from "react-bootstrap"

export const metadata: Metadata = { title: "About" }

export default function AboutPage() {
    return (
        <>
            <section className="bg-dark bg-img-1">
                <Container>
                    <div className="row mb-3 text-center text-light">
                        <div className="col-12 themed-grid-col">
                            <h1 className="display-3">About our company</h1>
                            <p>We are a small startup company located in Beautiful Madang, PNG something develop software applications.</p>
                        </div>
                    </div>
                </Container>
            </section>
        </>
    )
}
