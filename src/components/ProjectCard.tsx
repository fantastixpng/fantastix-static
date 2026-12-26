'use client';

import React, { useState } from "react"
import { Card, Modal, Button } from "react-bootstrap";
import { Product, ProjectDetails } from '../libs/types';

function ModalButton() {
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  return (
    <>
      <Button variant={"dark"} size={"lg"} onClick={handleShow}>
        Get a free Quote
      </Button>

      <Modal
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
        centered
        size="lg"
        fullscreen="false">
        <Modal.Header closeButton>
          <Modal.Title>Request a Quote</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          hello
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Prev
          </Button>
          <Button variant="primary" onClick={handleClose}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export const ProductCard = ({ data }: { data: Product }) => {
  // const myImg = getImage(data.imgSrc);
  // const imgSrc = getSrc(data.imgSrc);

  return (
    <a href={data.link}>
      <Card>
        <Card.Img src={data.imgSrc} className="" />
        {/*<StaticImage
        className="card-img-top"
        src={imgSrc}
        placeholder="blurred"
        layout="fixed"
        alt={data.name}
        formats={["auto", "webp", "avif"]}
      />*/}

        {/*<Image src="../images/icons/react-icon.svg" alt="d"/>*/}
        {/*<GatsbyImage image={myImg} alt={data.name} />*/}

        <Card.ImgOverlay>
          <div className="bottom">
            <Card.Title>{data.name}</Card.Title>
            <Card.Text className="badge bg-secondary">{data.type?.join(" . ")}</Card.Text>
            <Card.Text>{data.desc}</Card.Text>
            {/* <Card.Text className="badge bg-secondary">{data.stack.join(" . ")}</Card.Text> */}
            <div className="mb-3">
              {data.stack && data.stack.slice(0, 3).map((tag, index) => (
                <span key={index} className="badge bg-secondary me-1 mb-1">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Card.ImgOverlay>
      </Card>
    </a>
  );
}

export const ProjectCard = ({ data, onClick }: { data: ProjectDetails, onClick: (data: ProjectDetails) => void }) => {
  // const myImg = getImage(data.imgSrc)
  // const imgSrc = getSrc(data.imgSrc);

  return (
    <>
      <Card
        className="hover-shadow transition-all"
        style={{ cursor: 'pointer' }}
        onClick={() => onClick(data)}
      >
        <Card.Img src={data.imgSrc} className="" />
        {/*<StaticImage
        className="card-img-top"
        src={imgSrc}
        placeholder="blurred"
        layout="fixed"
        alt={data.name}
        formats={["auto", "webp", "avif"]}
      />*/}

        {/*<Image src="../images/icons/react-icon.svg" alt="d"/>*/}
        {/*<GatsbyImage image={myImg} alt={data.name} />*/}

        <Card.ImgOverlay>
          <div className="bottom">
            <Card.Title>{data.name}</Card.Title>
            {/* <div className="d-flex justify-content-between align-items-start mb-3">
              <Card.Title>{data.name}</Card.Title>
              <span className="badge bg-primary">{data.timeline?.status || 'Active'}</span>
            </div> */}
            {/* <Card.Text className="text-white text-small">{data.technologies.join(" . ")}</Card.Text> */}
            {/* <Card.Text>{data.problem}</Card.Text> */}
            {/* <Card.Text className="badge bg-secondary">{data.tags.join(" . ")}</Card.Text> */}
            {/* <Card.Text className="text-muted" style={{
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}>
              {data.customerRequirements}
            </Card.Text> */}
            <div className="mb-3">
              {data.tags && data.tags.slice(0, 3).map((tag: any, index: number) => (
                <span key={index} className="badge bg-secondary me-1 mb-1">
                  {tag}
                </span>
              ))}
            </div>


            {/* <div className="mt-3">
              <small className="text-muted">
                <strong>Technologies:</strong> {data.technologies?.slice(0, 3).join(', ')}...
              </small>
            </div> */}
          </div>
        </Card.ImgOverlay>

        {/* <Card.Footer className="bg-transparent border-top-0">
          <Button
            variant="outline-primary"
            size="sm"
            className="w-100"
            onClick={() => onClick(data)}
          >
            View Project Details
          </Button>
        </Card.Footer> */}
      </Card>
    </>
  )
}