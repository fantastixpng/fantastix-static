import React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Pricing" }

export default function PricingPage() {
    return (
        <>
            <section className="bg-dark bg-img-1">
                <div className="container"><div className="row mb-3 text-center text-light"><div className="col-12 themed-grid-col">
                    <h1 className="display-3">Pricing</h1><p>Explore software development options for your business.</p>
                </div></div></div>
            </section>

            <section className="bg-img-2">
                <div className="container">

                    <div className="row mb-3 text-center">

                        <div className="col-12 themed-grid-col">
                            <h1 className="display-3">Let's talk about your project?</h1>
                            <a className="btn btn-dark btn-secondary rounded rounded-pill" href="/contact">Get A Quote</a>
                        </div>

                    </div>

                </div>
            </section>

        </>
    )
}