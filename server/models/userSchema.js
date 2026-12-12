const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema({
  fname: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    validate(value) {
      if (!validator.isEmail(value)) {
        throw new Error("not valid email address");
      }
    }
  },
  mobile: {
    type: String,
    required: true,
    unique: true,
    maxlength: 10
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  tokens: [
    {
      token: {
        type: String,
        required: true
      }
    }
  ],
  // Each entry points at a product's `id` field.
  carts: [
    {
      productId: { type: String, required: true },
      qty: { type: Number, default: 1, min: 1 }
    }
  ]
});

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

// Never send the password hash or session tokens to the client.
userSchema.set("toJSON", {
  transform(doc, ret) {
    delete ret.password;
    delete ret.tokens;
    delete ret.__v;
    return ret;
  }
});

userSchema.methods.generateAuthtoken = async function () {
  const token = jwt.sign({ _id: this._id.toString() }, process.env.KEY, {
    expiresIn: "7d"
  });
  this.tokens = this.tokens.concat({ token });
  await this.save();
  return token;
};

userSchema.methods.addcartdata = async function (productId) {
  const item = this.carts.find(entry => entry.productId === productId);
  if (item) {
    item.qty += 1;
  } else {
    this.carts.push({ productId, qty: 1 });
  }
  await this.save();
  return this.carts;
};

userSchema.methods.removecartdata = async function (productId) {
  this.carts = this.carts.filter(entry => entry.productId !== productId);
  await this.save();
  return this.carts;
};

const USER = mongoose.model("USER", userSchema);

module.exports = USER;
