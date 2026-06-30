import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (req, res) => {
  try {
    const {
      bookId,
      bookTitle,
      author,
      rentalFee,
      duration,
      borrowerName,
      borrowerEmail,
      paymentMethod,
    } = req.body;

    if (!bookId || !bookTitle || !rentalFee || !duration) {
      return res.status(400).json({ error: "Missing payment details." });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Borrow Book: ${bookTitle}`,
              description: `Duration: ${duration} days`,
            },
            unit_amount: Number(rentalFee) * 100,
          },
          quantity: 1,
        },
      ],

      customer_email: borrowerEmail || undefined,

      metadata: {
        bookId: String(bookId),
        bookTitle: String(bookTitle),
        author: String(author || "Unknown Author"),
        rentalFee: String(rentalFee),
        duration: String(duration),
        borrowerName: String(borrowerName || "Student"),
        borrowerEmail: String(borrowerEmail || ""),
        paymentMethod: String(paymentMethod || "stripe"),
      },

      success_url: `${process.env.FRONTEND_URL}/receipt?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/rental/${bookId}`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const getCheckoutSession = async (req, res) => {
  try {
    const { session_id } = req.params;

    const session = await stripe.checkout.sessions.retrieve(session_id);

    res.json({
      paymentStatus: session.payment_status,
      amountTotal: session.amount_total,
      currency: session.currency,
      receipt: session.metadata,
    });
  } catch (error) {
    console.error("Get checkout session error:", error);
    res.status(500).json({ error: error.message });
  }
};