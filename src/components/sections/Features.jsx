import Data from "@data/sections/features.json";
import Accordion from 'react-bootstrap/Accordion';

const FeaturesSection = () => {
  return (
    <section className="core-features">
        <div className="container">
        <div className="row">
            <div className="col-lg-6" >
            <div className="space">
                <div className="heading-style-2">
                <div className="container">
                    <div className="row">
                    <div className="col-lg-12">
                        <div className="data">
                            <span>{Data.subtitle}</span>
                            <h2>{Data.title}</h2>
                        </div>
                    </div>         
                    </div>
                </div>
                </div>

                <Accordion defaultActiveKey="features-acc-0">
                    {Data.items.map((item, key) => (
                    <Accordion.Item key={`features-item-${key}`} eventKey={`features-acc-${key}`}>
                        <Accordion.Header>
                            <span className="num">{item.num}</span> {item.title}
                        </Accordion.Header>
                        <Accordion.Body>
                            <p>{item.text}</p>
                        </Accordion.Body>
                    </Accordion.Item>
                    ))}
                </Accordion>

            </div>
            </div>
            <div className="col-lg-6" >
                <div className="shape">
                    <figure>
                        <img src={Data.image.url} alt={Data.image.alt} />
                    </figure>
                </div>
            </div>
        </div>
        </div>

    </section>
  );
};

export default FeaturesSection;