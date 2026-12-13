export type Localized = { en: string; hi: string };
// Text that exists in the report's own language. `mixed` is required when lang is 'hi-en'.
export type ReportString = Localized & { mixed?: string };
export type Source = 'text' | 'voice' | 'screenshot';
export type ReportLang = 'en' | 'hi' | 'hi-en';
export type Urgency = 'critical' | 'high' | 'medium' | 'low';
type Confidence = 'low' | 'medium' | 'high';
type Fact = { text: Localized; source: Source };
// quote: the exact phrase of input.content that a reported fact comes from.
type ReportedFact = Fact & { quote: ReportString };

export type Scenario = {
  id: string;
  // Set only for an answer from the live Gemini mode.
  live?: boolean;
  // Set when the AI could not be used and rules built the card.
  offline?: boolean;
  title: Localized;
  lang: ReportLang;
  excerpt: ReportString;
  input: { type: Source; content: ReportString };
  analysis: {
    incidentType: Localized;
    urgency: Urgency;
    // The words that made the rules raise the urgency.
    ruleWords?: string[];
    confidence: Confidence;
    summary: Localized;
    // Exact phrases that privacy options hide in a shared report.
    places: { en: string[]; hi: string[] };
    names: { en: string[]; hi: string[] };
    // Where the typed text and the media disagree. Live answers only.
    conflicts?: Localized[];
    noMedia: boolean;
    observed: Fact[];
    reported: ReportedFact[];
    unverifiedClaims: Localized[];
    risks: Localized[];
    peopleAtRisk: Localized[];
    locationClues: Localized[];
    missingInfo: Localized[];
    firstAid: boolean;
    actions: { next5Minutes: Localized[]; nextHour: Localized[]; doNot: Localized[] };
    resourceCategories: string[];
  };
};

// Prepared samples, all shown as "Sample output". No real places, people, numbers or organisations.
export const scenarios: Scenario[] = [
  {
    id: 'flood-school',
    title: { en: 'Flooded street, children stuck near a school', hi: 'जलभराव वाली सड़क, स्कूल के पास बच्चे फँसे' },
    lang: 'hi',
    excerpt: {
      en: 'Water above knee level, about 10 to 12 kids stuck on the school steps',
      hi: 'घुटनों से ऊपर पानी, करीब 10 से 12 बच्चे स्कूल की सीढ़ियों पर फँसे',
    },
    input: {
      type: 'text',
      content: {
        en: "Street near the school is flooded, water above knee level and rising. About 10-12 kids are stuck on the school steps, one teacher is with them. Autos and cars can't get through. Please send help fast.",
        hi: 'स्कूल के पास की सड़क पर पानी भर गया है, घुटनों से ऊपर है और बढ़ रहा है। करीब 10-12 बच्चे स्कूल की सीढ़ियों पर फँसे हैं, एक टीचर उनके साथ हैं। ऑटो और गाड़ियाँ नहीं निकल पा रहीं। जल्दी मदद भेजें।',
      },
    },
    analysis: {
      incidentType: { en: 'Flooding', hi: 'जलभराव' },
      urgency: 'critical',
      confidence: 'medium',
      summary: {
        en: 'Children are stranded by rising floodwater near a school, with one adult present. The water is above knee level and still rising.',
        hi: 'स्कूल के पास बढ़ते पानी में बच्चे फँसे हैं, उनके साथ एक वयस्क है। पानी घुटनों से ऊपर है और अब भी बढ़ रहा है।',
      },
      places: {
        en: ['near a school', 'near the school', 'near the school gate', 'school steps'],
        hi: ['स्कूल के पास', 'स्कूल की सीढ़ियाँ', 'स्कूल की सीढ़ियों'],
      },
      names: { en: [], hi: [] },
      noMedia: true,
      observed: [],
      reported: [
        {
          text: { en: 'Water is above knee level and rising.', hi: 'पानी घुटनों से ऊपर है और बढ़ रहा है।' },
          source: 'text',
          quote: { en: 'water above knee level and rising', hi: 'घुटनों से ऊपर है और बढ़ रहा है' },
        },
        {
          text: { en: 'About 10 to 12 children are on the school steps.', hi: 'करीब 10 से 12 बच्चे स्कूल की सीढ़ियों पर हैं।' },
          source: 'text',
          quote: { en: 'About 10-12 kids are stuck on the school steps', hi: 'करीब 10-12 बच्चे स्कूल की सीढ़ियों पर फँसे हैं' },
        },
        {
          text: { en: 'One teacher is with them.', hi: 'उनके साथ एक टीचर हैं।' },
          source: 'text',
          quote: { en: 'one teacher is with them', hi: 'एक टीचर उनके साथ हैं' },
        },
        {
          text: { en: 'Vehicles cannot get through.', hi: 'गाड़ियाँ नहीं निकल पा रहीं।' },
          source: 'text',
          quote: { en: "Autos and cars can't get through", hi: 'ऑटो और गाड़ियाँ नहीं निकल पा रहीं' },
        },
      ],
      unverifiedClaims: [
        {
          en: 'The number of children (about 10 to 12) is an estimate.',
          hi: 'बच्चों की संख्या (करीब 10 से 12) एक अनुमान है।',
        },
      ],
      risks: [
        { en: 'Children being swept away if they try to cross', hi: 'पार करने की कोशिश में बच्चों का बह जाना' },
        { en: 'Electric shock from wires or poles in the water', hi: 'पानी में तारों या खंभों से करंट लगना' },
      ],
      peopleAtRisk: [
        { en: 'About 10 to 12 children', hi: 'करीब 10 से 12 बच्चे' },
        { en: 'One teacher', hi: 'एक टीचर' },
      ],
      locationClues: [
        { en: 'Near a school (name not given)', hi: 'एक स्कूल के पास (नाम नहीं बताया)' },
        { en: 'School steps', hi: 'स्कूल की सीढ़ियाँ' },
      ],
      missingInfo: [
        { en: 'School name or exact location', hi: 'स्कूल का नाम या सटीक जगह' },
        { en: 'Whether any child is hurt or unwell', hi: 'क्या कोई बच्चा घायल या बीमार है' },
        { en: 'Whether the building has a higher floor', hi: 'क्या इमारत में ऊपरी मंज़िल है' },
      ],
      firstAid: false,
      actions: {
        next5Minutes: [
          { en: "Call 112. Give the school's name and location.", hi: '112 पर कॉल करें। स्कूल का नाम और जगह बताएँ।' },
          {
            en: 'Keep the children on the steps, or move them inside to a higher floor.',
            hi: 'बच्चों को सीढ़ियों पर रखें, या अंदर ऊपरी मंज़िल पर ले जाएँ।',
          },
          { en: 'Keep everyone away from poles, wires and open drains.', hi: 'सभी को खंभों, तारों और खुले नालों से दूर रखें।' },
        ],
        nextHour: [
          { en: 'Count the children and write down their names.', hi: 'बच्चों की गिनती करें और उनके नाम लिख लें।' },
          {
            en: 'Tell parents through the school once everyone is safe.',
            hi: 'सब सुरक्षित होने पर स्कूल के ज़रिए माता-पिता को बताएँ।',
          },
          { en: 'Keep one phone charged for updates.', hi: 'जानकारी के लिए एक फ़ोन चार्ज रखें।' },
        ],
        doNot: [
          { en: 'Do not let children wade through the water.', hi: 'बच्चों को पानी में चलने न दें।' },
          {
            en: 'Do not try to carry children across moving water.',
            hi: 'बहते पानी में बच्चों को उठाकर पार कराने की कोशिश न करें।',
          },
          { en: 'Do not touch poles or wires in or near the water.', hi: 'पानी में या उसके पास खंभे या तार न छुएँ।' },
        ],
      },
      resourceCategories: ['emergency', 'disaster-response'],
    },
  },
  {
    id: 'road-accident',
    title: { en: 'Road accident, one person injured', hi: 'सड़क दुर्घटना, एक व्यक्ति घायल' },
    lang: 'hi',
    excerpt: {
      en: 'Bike and truck collision, a man bleeding from the head, conscious',
      hi: 'बाइक और ट्रक की टक्कर, आदमी के सिर से खून, होश में है',
    },
    input: {
      type: 'voice',
      content: {
        en: "Brother, send someone quickly, a bike and a truck have collided here. A man is lying on the road, bleeding from his head. He is conscious but can't get up. People have gathered.",
        hi: 'भैया जल्दी कोई भेजो, यहाँ बाइक और ट्रक की टक्कर हुई है। एक आदमी सड़क पर पड़ा है, सिर से खून आ रहा है। होश में है पर उठ नहीं पा रहा। लोग इकट्ठा हो गए हैं।',
      },
    },
    analysis: {
      incidentType: { en: 'Road accident', hi: 'सड़क दुर्घटना' },
      urgency: 'critical',
      confidence: 'medium',
      summary: {
        en: 'A man is injured after a bike and truck collision. He is conscious, bleeding from the head and cannot stand.',
        hi: 'बाइक और ट्रक की टक्कर में एक आदमी घायल है। वह होश में है, सिर से खून बह रहा है और खड़ा नहीं हो पा रहा।',
      },
      places: { en: [], hi: [] },
      names: { en: [], hi: [] },
      noMedia: true,
      observed: [],
      reported: [
        {
          text: { en: 'A bike and a truck collided.', hi: 'बाइक और ट्रक की टक्कर हुई।' },
          source: 'voice',
          quote: { en: 'a bike and a truck have collided', hi: 'बाइक और ट्रक की टक्कर हुई है' },
        },
        {
          text: {
            en: 'A man is lying on the road, bleeding from the head.',
            hi: 'एक आदमी सड़क पर पड़ा है, सिर से खून बह रहा है।',
          },
          source: 'voice',
          quote: {
            en: 'A man is lying on the road, bleeding from his head',
            hi: 'एक आदमी सड़क पर पड़ा है, सिर से खून आ रहा है',
          },
        },
        {
          text: { en: 'He is conscious but cannot get up.', hi: 'वह होश में है पर उठ नहीं पा रहा।' },
          source: 'voice',
          quote: { en: "He is conscious but can't get up", hi: 'होश में है पर उठ नहीं पा रहा' },
        },
        {
          text: { en: 'A crowd has gathered.', hi: 'भीड़ इकट्ठा हो गई है।' },
          source: 'voice',
          quote: { en: 'People have gathered', hi: 'लोग इकट्ठा हो गए हैं' },
        },
      ],
      unverifiedClaims: [
        {
          en: 'His condition is described by a bystander, not checked by a medical worker.',
          hi: 'उसकी हालत एक राहगीर ने बताई है, किसी स्वास्थ्यकर्मी ने नहीं जाँची।',
        },
      ],
      risks: [
        { en: 'Head, neck or spine injury', hi: 'सिर, गर्दन या रीढ़ की चोट' },
        { en: 'Heavy bleeding', hi: 'ज़्यादा खून बहना' },
        { en: 'Being hit by other traffic', hi: 'दूसरी गाड़ियों से टक्कर' },
      ],
      peopleAtRisk: [
        { en: 'The injured man', hi: 'घायल आदमी' },
        { en: 'People standing on the road', hi: 'सड़क पर खड़े लोग' },
      ],
      locationClues: [{ en: 'A road used by trucks (no road name given)', hi: 'ट्रकों वाली सड़क (सड़क का नाम नहीं बताया)' }],
      missingInfo: [
        { en: 'Exact location or a landmark', hi: 'सटीक जगह या कोई पहचान चिह्न' },
        { en: 'Whether anyone else is hurt', hi: 'क्या कोई और घायल है' },
        { en: 'Whether he is breathing normally', hi: 'क्या वह ठीक से साँस ले रहा है' },
      ],
      firstAid: true,
      actions: {
        next5Minutes: [
          {
            en: 'Call 112. Say a person is injured and bleeding from the head.',
            hi: '112 पर कॉल करें। बताएँ कि एक व्यक्ति घायल है और सिर से खून बह रहा है।',
          },
          { en: 'Make the area safe: warn oncoming traffic.', hi: 'जगह सुरक्षित करें: आने वाली गाड़ियों को सावधान करें।' },
          {
            en: 'First aid: press a clean cloth firmly on the wound.',
            hi: 'प्राथमिक उपचार: घाव पर साफ़ कपड़ा कसकर दबाएँ।',
          },
          {
            en: 'First aid: keep him still and talk to him. Do not move his head or neck.',
            hi: 'प्राथमिक उपचार: उसे स्थिर रखें और उससे बात करते रहें। सिर या गर्दन न हिलाएँ।',
          },
        ],
        nextHour: [
          {
            en: 'Stay with him until help arrives. Tell responders what you saw.',
            hi: 'मदद आने तक उसके साथ रहें। जो देखा वह बचाव दल को बताएँ।',
          },
          { en: 'Keep the crowd back so responders can reach him.', hi: 'भीड़ को पीछे रखें ताकि बचाव दल उस तक पहुँच सके।' },
          { en: 'Note the vehicle numbers if it is safe to do so.', hi: 'सुरक्षित हो तो गाड़ियों के नंबर लिख लें।' },
        ],
        doNot: [
          { en: 'Do not move him unless he is in immediate danger.', hi: 'जब तक तुरंत ख़तरा न हो, उसे न हिलाएँ।' },
          { en: 'Do not remove a helmet if he is wearing one.', hi: 'अगर हेलमेट पहना है तो उसे न उतारें।' },
          { en: 'Do not give him food or water.', hi: 'उसे खाना या पानी न दें।' },
        ],
      },
      resourceCategories: ['emergency', 'ambulance', 'police'],
    },
  },
  {
    id: 'missing-child-forward',
    title: { en: 'Viral forward about a missing child', hi: 'लापता बच्चे का वायरल फ़ॉरवर्ड' },
    lang: 'en',
    excerpt: {
      en: 'Forwarded many times: 6-year-old girl missing near a market',
      hi: 'कई बार फ़ॉरवर्ड हुआ: बाज़ार के पास से 6 साल की बच्ची लापता',
    },
    input: {
      type: 'screenshot',
      content: {
        en: 'URGENT!!! 6 year old girl missing since morning near the market. Wearing red frock. Please share in all groups. Call [number removed]',
        hi: 'ज़रूरी!!! 6 साल की बच्ची सुबह से बाज़ार के पास से लापता है। लाल फ़्रॉक पहने है। सभी ग्रुप में शेयर करें। कॉल करें [नंबर हटाया गया]',
      },
    },
    analysis: {
      incidentType: { en: 'Unverified forwarded alert (missing child)', hi: 'बिना पुष्टि का फ़ॉरवर्ड अलर्ट (लापता बच्चा)' },
      urgency: 'high',
      confidence: 'low',
      summary: {
        en: 'A forwarded message reports a missing child. It has no date, no place name and no official source, so it cannot be confirmed. Do not forward it.',
        hi: 'एक फ़ॉरवर्ड संदेश में लापता बच्चे की बात है। इसमें न तारीख है, न जगह का नाम, न कोई आधिकारिक स्रोत, इसलिए इसकी पुष्टि नहीं हो सकती। इसे फ़ॉरवर्ड न करें।',
      },
      places: { en: ['near the market', 'near a market'], hi: ['बाज़ार के पास'] },
      names: { en: [], hi: [] },
      noMedia: true,
      observed: [],
      reported: [
        {
          text: { en: 'A 6-year-old girl has been missing since morning.', hi: '6 साल की बच्ची सुबह से लापता है।' },
          source: 'screenshot',
          quote: { en: '6 year old girl missing since morning', hi: '6 साल की बच्ची सुबह से' },
        },
        {
          text: { en: 'She was last seen near a market.', hi: 'उसे आख़िरी बार बाज़ार के पास देखा गया।' },
          source: 'screenshot',
          quote: { en: 'near the market', hi: 'बाज़ार के पास से' },
        },
        {
          text: { en: 'She is wearing a red frock.', hi: 'वह लाल फ़्रॉक पहने है।' },
          source: 'screenshot',
          quote: { en: 'Wearing red frock', hi: 'लाल फ़्रॉक पहने है' },
        },
      ],
      unverifiedClaims: [
        {
          en: 'The whole message is unverified: it has no date, place name or official source.',
          hi: 'पूरा संदेश बिना पुष्टि का है: इसमें न तारीख है, न जगह का नाम, न आधिकारिक स्रोत।',
        },
        { en: 'It may be old or already resolved.', hi: 'यह पुराना हो सकता है या मामला सुलझ चुका हो सकता है।' },
      ],
      risks: [
        { en: 'Spreading false or outdated information', hi: 'झूठी या पुरानी जानकारी फैलना' },
        { en: 'Scammers using the number in the message', hi: 'संदेश के नंबर का धोखेबाज़ों द्वारा इस्तेमाल' },
        { en: "A child's details being shared publicly", hi: 'बच्चे की जानकारी सार्वजनिक रूप से फैलना' },
      ],
      peopleAtRisk: [{ en: 'The child, if the report is real', hi: 'बच्ची, अगर ख़बर सच है' }],
      locationClues: [{ en: 'Near a market (no name or city given)', hi: 'बाज़ार के पास (नाम या शहर नहीं बताया)' }],
      missingInfo: [
        { en: 'Date the message was first sent', hi: 'संदेश पहली बार कब भेजा गया' },
        { en: 'City or area', hi: 'शहर या इलाका' },
        { en: 'Whether police have a report', hi: 'क्या पुलिस में रिपोर्ट दर्ज है' },
      ],
      firstAid: false,
      actions: {
        next5Minutes: [
          { en: 'Do not forward it until it is confirmed.', hi: 'पुष्टि होने तक इसे फ़ॉरवर्ड न करें।' },
          {
            en: 'If you have seen this child or have direct information, call 112 now.',
            hi: 'अगर आपने इस बच्ची को देखा है या सीधी जानकारी है, तो अभी 112 पर कॉल करें।',
          },
          { en: 'Ask the person who sent it where it came from.', hi: 'भेजने वाले से पूछें कि यह कहाँ से आया।' },
        ],
        nextHour: [
          {
            en: 'Check whether police or an official account has shared it.',
            hi: 'देखें कि पुलिस या किसी आधिकारिक खाते ने इसे साझा किया है या नहीं।',
          },
          {
            en: 'If it turns out false or old, tell the group that shared it.',
            hi: 'अगर यह झूठा या पुराना निकले, तो जिस ग्रुप में आया उसे बताएँ।',
          },
        ],
        doNot: [
          { en: "Do not forward the message or the child's details.", hi: 'संदेश या बच्ची की जानकारी फ़ॉरवर्ड न करें।' },
          {
            en: 'Do not send money or personal details to anyone named in the message.',
            hi: 'संदेश में बताए किसी व्यक्ति को पैसे या निजी जानकारी न भेजें।',
          },
          {
            en: 'Do not call the number in the message unless you have information about the child.',
            hi: 'जब तक बच्ची के बारे में जानकारी न हो, संदेश वाले नंबर पर कॉल न करें।',
          },
        ],
      },
      resourceCategories: ['emergency', 'police', 'child-helpline'],
    },
  },
  {
    id: 'camp-food-shortage',
    title: { en: 'Food running out at a relief camp', hi: 'राहत शिविर में खाना खत्म हो रहा है' },
    lang: 'hi',
    excerpt: {
      en: 'About 200 people, food left only for tonight, drinking water low',
      hi: 'करीब 200 लोग, सिर्फ़ आज रात का खाना बचा, पीने का पानी कम',
    },
    input: {
      type: 'text',
      content: {
        en: 'Relief camp has around 200 people, food is left only for tonight. Many small children and some elderly. Drinking water is also low. No one from the administration has come since yesterday.',
        hi: 'राहत शिविर में करीब 200 लोग हैं, खाना सिर्फ़ आज रात का बचा है। कई छोटे बच्चे और कुछ बुज़ुर्ग हैं। पीने का पानी भी कम है। कल से प्रशासन से कोई नहीं आया।',
      },
    },
    analysis: {
      incidentType: { en: 'Relief camp supply shortage', hi: 'राहत शिविर में सामान की कमी' },
      urgency: 'medium',
      confidence: 'medium',
      summary: {
        en: 'A relief camp of about 200 people has food for one more night and little drinking water. Children and older people are most at risk.',
        hi: 'करीब 200 लोगों वाले राहत शिविर में एक रात का खाना और थोड़ा पीने का पानी बचा है। बच्चों और बुज़ुर्गों को सबसे ज़्यादा ख़तरा है।',
      },
      places: { en: [], hi: [] },
      names: { en: [], hi: [] },
      noMedia: true,
      observed: [],
      reported: [
        {
          text: { en: 'About 200 people are in the camp.', hi: 'शिविर में करीब 200 लोग हैं।' },
          source: 'text',
          quote: { en: 'around 200 people', hi: 'करीब 200 लोग हैं' },
        },
        {
          text: { en: 'Food is left only for tonight.', hi: 'खाना सिर्फ़ आज रात का बचा है।' },
          source: 'text',
          quote: { en: 'food is left only for tonight', hi: 'खाना सिर्फ़ आज रात का बचा है' },
        },
        {
          text: { en: 'There are many small children and some older people.', hi: 'कई छोटे बच्चे और कुछ बुज़ुर्ग हैं।' },
          source: 'text',
          quote: { en: 'Many small children and some elderly', hi: 'कई छोटे बच्चे और कुछ बुज़ुर्ग हैं' },
        },
        {
          text: { en: 'Drinking water is running low.', hi: 'पीने का पानी कम हो रहा है।' },
          source: 'text',
          quote: { en: 'Drinking water is also low', hi: 'पीने का पानी भी कम है' },
        },
        {
          text: { en: 'No officials have visited since yesterday.', hi: 'कल से कोई अधिकारी नहीं आया।' },
          source: 'text',
          quote: { en: 'No one from the administration has come since yesterday', hi: 'कल से प्रशासन से कोई नहीं आया' },
        },
      ],
      unverifiedClaims: [
        { en: 'The count of about 200 people is an estimate.', hi: 'करीब 200 लोगों की गिनती एक अनुमान है।' },
      ],
      risks: [
        { en: 'Dehydration, especially in children and older people', hi: 'पानी की कमी, ख़ासकर बच्चों और बुज़ुर्गों में' },
        { en: 'Illness from unsafe water', hi: 'असुरक्षित पानी से बीमारी' },
        { en: 'Tension over sharing limited food', hi: 'कम खाने के बँटवारे पर तनाव' },
      ],
      peopleAtRisk: [
        { en: 'Small children', hi: 'छोटे बच्चे' },
        { en: 'Older people', hi: 'बुज़ुर्ग' },
        { en: 'Anyone who is ill or pregnant', hi: 'बीमार या गर्भवती लोग' },
      ],
      locationClues: [{ en: 'A relief camp (name and place not given)', hi: 'एक राहत शिविर (नाम और जगह नहीं बताई)' }],
      missingInfo: [
        { en: 'Camp name and location', hi: 'शिविर का नाम और जगह' },
        { en: 'Exact number of people and children', hi: 'लोगों और बच्चों की सही संख्या' },
        { en: 'Who runs the camp', hi: 'शिविर कौन चला रहा है' },
      ],
      firstAid: false,
      actions: {
        next5Minutes: [
          {
            en: 'If anyone is very weak, confused or unconscious, call 112.',
            hi: 'अगर कोई बहुत कमज़ोर, भ्रमित या बेहोश है, तो 112 पर कॉल करें।',
          },
          { en: 'Count the food and drinking water that is left.', hi: 'बचे हुए खाने और पीने के पानी की गिनती करें।' },
          {
            en: 'Give drinking water to children, older and sick people first.',
            hi: 'पीने का पानी पहले बच्चों, बुज़ुर्गों और बीमारों को दें।',
          },
        ],
        nextHour: [
          {
            en: 'Report the shortage to the camp authority or district disaster office.',
            hi: 'कमी की जानकारी शिविर प्रबंधन या ज़िला आपदा कार्यालय को दें।',
          },
          {
            en: 'List urgent needs: food, water, baby food, medicines.',
            hi: 'ज़रूरी चीज़ों की सूची बनाएँ: खाना, पानी, बच्चों का खाना, दवाइयाँ।',
          },
          { en: 'Boil or filter water before drinking, if possible.', hi: 'हो सके तो पीने से पहले पानी उबालें या छानें।' },
        ],
        doNot: [
          {
            en: 'Do not drink untreated water if safe water is available.',
            hi: 'सुरक्षित पानी हो तो बिना साफ़ किया पानी न पिएँ।',
          },
          { en: 'Do not spread unconfirmed rumours about supplies.', hi: 'सामान के बारे में बिना पुष्टि की अफ़वाहें न फैलाएँ।' },
          {
            en: 'Do not leave the camp in unsafe conditions to look for food.',
            hi: 'खाना ढूँढने के लिए असुरक्षित हालात में शिविर न छोड़ें।',
          },
        ],
      },
      resourceCategories: ['food-relief', 'disaster-response'],
    },
  },
];

export const firstScenario = scenarios[0];
export const scenarioById = (id: string) => scenarios.find((s) => s.id === id) ?? firstScenario;

export const originalKey = (lang: ReportLang) => (lang === 'hi-en' ? 'mixed' : lang);
// The report excerpt or content exactly as received, so it always matches its language tag.
export const asReceived = (text: ReportString, lang: ReportLang) => text[originalKey(lang)] ?? text.en;
export const htmlLang = (lang: ReportLang) => (lang === 'hi-en' ? 'hi-Latn' : lang);
