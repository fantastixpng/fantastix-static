import React from "react";

class ToolsTechSection extends React.Component {
  render() {
    return (
      <section id="software-stacks" className="bg-light text-dark">
        <div className="container">
          <div className="row justify-content-center mb-10">
            <div className="col-xl-8 col-lg-9 text-center">
              {}
              <h2 className="display-5 mx-xl-10">Tools and Technologies</h2>
              <p className="lead">
                Tools and technologies I use for my projects.
              </p>
            </div>
          </div>
          <div className="row row-cols-4 g-5 text-center">
            <div className="col">
              <img
                src="/images/icons/android-icon.svg"
                alt="Android"
                height={50}
              />
            </div>
            <div className="col">
              <img src="/images/icons/java-icon.svg" alt="Java" height={50} />
            </div>
            <div className="col">
              <img src="/images/icons/kotlin-icon.svg" alt="Kotlin" height={50} />
            </div>
            <div className="col">
              <img
                src="/images/icons/javascript-icon.svg"
                alt="JavaScript"
                height={50}
              />
            </div>
            <div className="col">
              <img
                src="/images/icons/mongodb-icon.svg"
                alt="MongoDB"
                height={50}
              />
            </div>
            <div className="col">
              <img src="/images/icons/mysql-icon.svg" alt="MySQL" height={50} />
            </div>
            <div className="col">
              <img src="/images/icons/nodejs-icon.svg" alt="NodeJs" height={50} />
            </div>
            <div className="col">
              <img src="/images/icons/php-icon.svg" alt="Php" height={50} />
            </div>
            {}
            {}
            {}
            {}
          </div>
        </div>
      </section>
    );
  }
}

export default ToolsTechSection;
