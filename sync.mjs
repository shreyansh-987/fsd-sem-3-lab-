import Fs from 'fs';

// Create a file
Fs.writeFileSync('Text.txt', 'This is Exp 2 of FSD', 'utf-8');
console.log('file created');

// Read the file
let data = Fs.readFileSync('Text.txt', 'utf-8');
console.log(`Data: ${data}`);

// Append data to the file
Fs.appendFileSync('Text.txt', '\nThis is the appended data', 'utf-8');
data = Fs.readFileSync('Text.txt', 'utf-8');
console.log(`Data after appending:\n ${data}`);

// Create a new file
Fs.writeFileSync('NewFile.txt', 'This is a new file', 'utf-8');
console.log('File created');

// Delete a file
Fs.unlinkSync('NewFile.txt');
console.log('File deleted');

// Make a folder (gives an error if it already exists)
Fs.mkdirSync('FOLDER');
console.log('Folder created');

// Delete the folder
Fs.rmdirSync('FOLDER');
console.log('Folder deleted');

// Check whether the file exists
if (Fs.existsSync('Text.txt')) {
    console.log('File exists');
} else {
    console.log('File does not exist');
}