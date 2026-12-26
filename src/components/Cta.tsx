import { Container } from "react-bootstrap";

export default function Cta() {
    return (
        <section className="bg-img-2">
            <Container>
                <div className="row mb-3 text-center">
                    <div className="col-12 themed-grid-col">
                        <h1 className="display-3">Let's talk about your project?</h1>
                        <a className="btn btn-dark btn-secondary rounded rounded-pill" href="/contact">Get A Quote</a>
                    </div>
                </div>
            </Container>
        </section>
    )
}